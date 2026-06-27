import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signedUrl } from "@/lib/storage";
import { StyleAnalyzer } from "@/components/style-analyzer";
import type { StyleAnalysisView } from "@/server/actions/style";

export const metadata = { title: "Style analysis · Atelier" };

export default async function StylePage() {
  const user = await requireUser();
  const latest = await prisma.styleAnalysis.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  let initial: StyleAnalysisView | null = null;
  if (latest) {
    const imageUrl = await signedUrl(latest.sourceImagePath, 3600).catch(() => null);
    initial = {
      id: latest.id,
      styleName: latest.styleName,
      summary: latest.summary,
      colorSeason: latest.colorSeason ?? "Your palette",
      undertone: latest.undertone ?? "neutral",
      bestColors: latest.bestColors,
      avoidColors: latest.avoidColors,
      recommended: latest.recommended,
      styleDirection: latest.styleDirection ?? "",
      imageUrl,
    };
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Discover</p>
        <h1 className="mt-1 text-3xl">Your style analysis</h1>
      </header>
      <StyleAnalyzer initial={initial} />
    </div>
  );
}
