import type { Profile } from "@prisma/client";

const STYLE_LABELS: Record<string, string> = {
  MINIMAL: "Minimal", CASUAL: "Casual", BUSINESS: "Business",
  STREETWEAR: "Streetwear", LUXURY: "Luxury", SPORT: "Sport",
};

export function summarizeProfile(profile: Profile | null): string {
  if (!profile) return "No style profile yet — assume a versatile, modern aesthetic.";
  const styles = profile.preferredStyles.map((s) => STYLE_LABELS[s] ?? s).join(", ") || "versatile";
  const colors = profile.favoriteColors.join(", ") || "no strong color preference";
  const lifestyles = profile.lifestyles.join(", ").toLowerCase() || "everyday life";
  const height = profile.heightCm ? ` Height: ${profile.heightCm}cm.` : "";
  return `Preferred styles: ${styles}. Favorite colors: ${colors}. Lifestyle: ${lifestyles}.${height}`;
}
