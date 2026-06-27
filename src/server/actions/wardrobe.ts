"use server";

import { revalidatePath } from "next/cache";
import type { ClothingCategory, Season, StyleType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeQuota, QuotaError } from "@/lib/billing/usage";
import { uploadUserImage, signedUrl } from "@/lib/storage";
import { scanWardrobeItem } from "@/lib/ai/wardrobe";
import { generateOutfit } from "@/lib/ai/outfit";
import { AiError } from "@/lib/ai/complete";
import { summarizeProfile } from "@/lib/profile-summary";
import { toMessage } from "@/lib/utils";
import type { ActionResult } from "./style";
import type { OutfitView } from "./outfit";

export interface WardrobeItemView {
  id: string;
  name: string;
  category: string;
  colors: string[];
  imageUrl: string | null;
}

const CATEGORIES: ClothingCategory[] = [
  "TOP", "BOTTOM", "OUTERWEAR", "DRESS", "SHOES", "ACCESSORY", "BAG",
];
const SEASONS: Season[] = ["SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL_SEASON"];
const STYLES: StyleType[] = ["MINIMAL", "CASUAL", "BUSINESS", "STREETWEAR", "LUXURY", "SPORT"];

/** Upload a clothing photo, let the AI tag it, and store it in the wardrobe. */
export async function addWardrobeItem(
  formData: FormData,
): Promise<ActionResult<WardrobeItemView>> {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please choose a clothing photo." };
  }

  try {
    await consumeQuota(user.id, plan, "WARDROBE_SCAN");

    const path = await uploadUserImage(user.id, file, "wardrobe");
    const url = await signedUrl(path);
    const scan = await scanWardrobeItem(url);

    const item = await prisma.wardrobeItem.create({
      data: {
        userId: user.id,
        imagePath: path,
        name: scan.name,
        category: normalize(scan.category, CATEGORIES, "ACCESSORY"),
        colors: scan.colors,
        style: scan.style ? normalize(scan.style, STYLES, "CASUAL") : null,
        season: normalize(scan.season, SEASONS, "ALL_SEASON"),
      },
      select: { id: true, name: true, category: true, colors: true },
    });

    const imageUrl = await signedUrl(path, 3600).catch(() => null);

    revalidatePath("/app/wardrobe");
    return { ok: true, data: { ...item, imageUrl } };
  } catch (err) {
    if (err instanceof QuotaError) return { ok: false, error: err.message, code: err.reason };
    if (err instanceof AiError) return { ok: false, error: err.message };
    return { ok: false, error: toMessage(err, "Could not add this item.") };
  }
}

export async function deleteWardrobeItem(id: string): Promise<ActionResult<null>> {
  const user = await requireUser();
  try {
    // Scope the delete to the owner so one user can't remove another's item.
    await prisma.wardrobeItem.deleteMany({ where: { id, userId: user.id } });
    revalidatePath("/app/wardrobe");
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: toMessage(err, "Could not remove this item.") };
  }
}

/** Build a head-to-toe look primarily from pieces the user actually owns. */
export async function createOutfitFromWardrobe(occasion?: string): Promise<ActionResult<OutfitView>> {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  try {
    const wardrobe = await prisma.wardrobeItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
    });
    if (wardrobe.length === 0) {
      return { ok: false, error: "Add a few items to your wardrobe first." };
    }

    await consumeQuota(user.id, plan, "OUTFIT_GENERATION");

    const result = await generateOutfit({
      styleProfile: summarizeProfile(user.profile),
      occasion: occasion ?? "Today",
      season: currentSeason(),
      wardrobe: wardrobe.map(
        (w) => `${w.name} — ${w.category.toLowerCase()}, ${w.colors.join("/") || "unspecified color"}`,
      ),
    });

    await prisma.outfit.create({
      data: {
        userId: user.id,
        source: "WARDROBE",
        title: result.title,
        occasion: occasion ?? "From your wardrobe",
        rationale: result.rationale,
        topText: result.top,
        bottomText: result.bottom,
        outerText: result.outerwear,
        shoesText: result.shoes,
        accessories: result.accessories,
        context: { fromWardrobe: true },
      },
    });

    revalidatePath("/app/outfits");
    return { ok: true, data: result };
  } catch (err) {
    if (err instanceof QuotaError) return { ok: false, error: err.message, code: err.reason };
    if (err instanceof AiError) return { ok: false, error: err.message };
    return { ok: false, error: toMessage(err, "Could not build an outfit.") };
  }
}

/** Coerce a free-form AI label to a known enum value, with a safe fallback. */
function normalize<T extends string>(value: string, allowed: T[], fallback: T): T {
  const upper = value.toUpperCase().replace(/\s+/g, "_") as T;
  return allowed.includes(upper) ? upper : fallback;
}

function currentSeason(date = new Date()): string {
  const m = date.getMonth();
  if (m <= 1 || m === 11) return "WINTER";
  if (m <= 4) return "SPRING";
  if (m <= 7) return "SUMMER";
  return "AUTUMN";
}
