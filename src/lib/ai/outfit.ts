import { models } from "./client";
import { structuredCompletion } from "./complete";
import { outfitSystem, PROMPT_VERSION } from "./prompts";
import { outfitSchema, outfitJsonSchema, type OutfitResult } from "./schemas";

export interface OutfitContext {
  styleProfile: string; // human-readable summary of preferred styles + colors
  occasion?: string; // e.g. "Today", "First date", "Job interview"
  weather?: { tempC: number; condition: string } | null;
  season?: string;
  wardrobe?: string[]; // optional list of owned-item descriptions
  avoid?: string[]; // previously generated titles, to encourage variety
}

export async function generateOutfit(ctx: OutfitContext): Promise<OutfitResult & { modelVersion: string }> {
  const lines = [
    `Style profile: ${ctx.styleProfile}`,
    ctx.occasion ? `Occasion: ${ctx.occasion}` : null,
    ctx.season ? `Season: ${ctx.season}` : null,
    ctx.weather ? `Weather: ${ctx.weather.tempC}°C, ${ctx.weather.condition}` : null,
    ctx.wardrobe?.length
      ? `Build primarily from these owned pieces when sensible:\n- ${ctx.wardrobe.join("\n- ")}`
      : "The user has not added a digital wardrobe; describe ideal pieces generically.",
    ctx.avoid?.length ? `Avoid repeating these recent looks: ${ctx.avoid.join("; ")}.` : null,
  ].filter(Boolean);

  const result = await structuredCompletion({
    model: models.text,
    temperature: 0.85, // higher -> more variety on "generate another"
    jsonSchema: outfitJsonSchema as never,
    zodSchema: outfitSchema,
    messages: [
      { role: "system", content: outfitSystem() },
      { role: "user", content: lines.join("\n") },
    ],
  });

  return { ...result, modelVersion: `${models.text}@${PROMPT_VERSION}` };
}
