import { Shirt } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signedUrl } from "@/lib/storage";
import { EmptyState } from "@/components/empty-state";
import { WardrobeManager, type WardrobeItemView } from "@/components/wardrobe-manager";

export const metadata = { title: "Wardrobe · Atelier" };

export default async function WardrobePage() {
  const user = await requireUser();
  const rows = await prisma.wardrobeItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, category: true, colors: true, imagePath: true },
  });

  // Sign thumbnails in parallel so the grid renders real images.
  const items: WardrobeItemView[] = await Promise.all(
    rows.map(async (r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      colors: r.colors,
      imageUrl: await signedUrl(r.imagePath, 3600).catch(() => null),
    })),
  );

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Your closet</p>
        <h1 className="mt-1 text-3xl">Digital wardrobe</h1>
      </header>

      {items.length === 0 ? (
        <div className="space-y-5">
          <EmptyState
            icon={Shirt}
            title="Your wardrobe is empty"
            body="Add photos of your clothes — the stylist tags each piece and builds outfits from what you own."
          />
          <WardrobeManager initialItems={[]} />
        </div>
      ) : (
        <WardrobeManager initialItems={items} />
      )}
    </div>
  );
}
