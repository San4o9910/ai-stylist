"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeQuota, QuotaError } from "@/lib/billing/usage";
import { uploadUserImage, signedUrl } from "@/lib/storage";
import { analyzeStyleFromImage } from "@/lib/ai/style-analysis";
import { AiError } from "@/lib/ai/complete";
import { toMessage } from "@/lib/utils";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: "PREMIUM_ONLY" | "LIMIT_REACHED" };

export interface StyleAnalysisView {
  id: string;
  styleName: string;
  summary: string;
  colorSeason: string;
  undertone: string;
  bestColors: string[];
  avoidColors: string[];
  recommended: string[];
  styleDirection: string;
  imageUrl: string | null;
}

/**
 * Full Style Analysis pipeline:
 *   auth -> quota -> upload -> sign -> vision AI -> persist
 * Returns the full analysis (and a signed thumbnail) so the client can render
 * the result instantly — no page reload.
 */
export async function analyzeStyle(
  formData: FormData,
): Promise<ActionResult<StyleAnalysisView>> {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please choose a photo to analyze." };
  }

  try {
    await consumeQuota(user.id, plan, "STYLE_ANALYSIS");

    const path = await uploadUserImage(user.id, file, "selfies");
    const url = await signedUrl(path);
    const result = await analyzeStyleFromImage(url);

    const saved = await prisma.styleAnalysis.create({
      data: {
        userId: user.id,
        sourceImagePath: path,
        styleName: result.styleName,
        summary: result.summary,
        colorSeason: result.colorSeason,
        undertone: result.undertone,
        bestColors: result.bestColors,
        avoidColors: result.avoidColors,
        recommended: result.recommended,
        styleDirection: result.styleDirection,
        raw: result as object,
        modelVersion: result.modelVersion,
      },
      select: { id: true },
    });

    // Re-sign for display (longer-lived than the AI's read URL).
    const imageUrl = await signedUrl(path, 3600).catch(() => null);

    revalidatePath("/app/style");
    return {
      ok: true,
      data: {
        id: saved.id,
        styleName: result.styleName,
        summary: result.summary,
        colorSeason: result.colorSeason,
        undertone: result.undertone,
        bestColors: result.bestColors,
        avoidColors: result.avoidColors,
        recommended: result.recommended,
        styleDirection: result.styleDirection,
        imageUrl,
      },
    };
  } catch (err) {
    if (err instanceof QuotaError) {
      return { ok: false, error: err.message, code: err.reason };
    }
    if (err instanceof AiError) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: toMessage(err, "Could not analyze your photo.") };
  }
}
