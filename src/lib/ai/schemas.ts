import { z } from "zod";

/**
 * Structured-output schemas. Each is paired with a hand-written JSON Schema for
 * OpenAI's `response_format: json_schema` (strict mode), and re-validated with
 * Zod after the call so a malformed model response never reaches the DB.
 */

export const styleAnalysisSchema = z.object({
  styleName: z.string().describe('Short label, e.g. "Modern Minimal"'),
  summary: z.string(),
  colorSeason: z
    .string()
    .describe('Seasonal color analysis, e.g. "Deep Autumn", "Cool Summer"'),
  undertone: z.enum(["warm", "cool", "neutral"]),
  bestColors: z.array(z.string()).max(8),
  avoidColors: z.array(z.string()).max(6).describe("Colors that fight the palette"),
  recommended: z.array(z.string()).max(8).describe("Recommended garment types"),
  styleDirection: z.string(),
});
export type StyleAnalysisResult = z.infer<typeof styleAnalysisSchema>;

export const styleAnalysisJsonSchema = {
  name: "style_analysis",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      styleName: { type: "string" },
      summary: { type: "string" },
      colorSeason: { type: "string" },
      undertone: { type: "string", enum: ["warm", "cool", "neutral"] },
      bestColors: { type: "array", items: { type: "string" } },
      avoidColors: { type: "array", items: { type: "string" } },
      recommended: { type: "array", items: { type: "string" } },
      styleDirection: { type: "string" },
    },
    required: [
      "styleName",
      "summary",
      "colorSeason",
      "undertone",
      "bestColors",
      "avoidColors",
      "recommended",
      "styleDirection",
    ],
  },
} as const;

export const outfitSchema = z.object({
  title: z.string(),
  top: z.string().nullable(),
  bottom: z.string().nullable(),
  outerwear: z.string().nullable(),
  shoes: z.string().nullable(),
  accessories: z.array(z.string()).max(6),
  rationale: z.string(),
});
export type OutfitResult = z.infer<typeof outfitSchema>;

export const outfitJsonSchema = {
  name: "outfit",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      title: { type: "string" },
      top: { type: ["string", "null"] },
      bottom: { type: ["string", "null"] },
      outerwear: { type: ["string", "null"] },
      shoes: { type: ["string", "null"] },
      accessories: { type: "array", items: { type: "string" } },
      rationale: { type: "string" },
    },
    required: ["title", "top", "bottom", "outerwear", "shoes", "accessories", "rationale"],
  },
} as const;

export const wardrobeItemSchema = z.object({
  name: z.string(),
  category: z.enum(["TOP", "BOTTOM", "OUTERWEAR", "DRESS", "SHOES", "ACCESSORY", "BAG"]),
  colors: z.array(z.string()).max(5),
  style: z
    .enum(["MINIMAL", "CASUAL", "BUSINESS", "STREETWEAR", "LUXURY", "SPORT"])
    .nullable(),
  season: z.enum(["SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL_SEASON"]),
});
export type WardrobeScanResult = z.infer<typeof wardrobeItemSchema>;

export const wardrobeItemJsonSchema = {
  name: "wardrobe_item",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      name: { type: "string" },
      category: {
        type: "string",
        enum: ["TOP", "BOTTOM", "OUTERWEAR", "DRESS", "SHOES", "ACCESSORY", "BAG"],
      },
      colors: { type: "array", items: { type: "string" } },
      style: {
        type: ["string", "null"],
        enum: ["MINIMAL", "CASUAL", "BUSINESS", "STREETWEAR", "LUXURY", "SPORT", null],
      },
      season: {
        type: "string",
        enum: ["SPRING", "SUMMER", "AUTUMN", "WINTER", "ALL_SEASON"],
      },
    },
    required: ["name", "category", "colors", "style", "season"],
  },
} as const;
