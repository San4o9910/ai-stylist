import { models } from "./client";
import { structuredCompletion } from "./complete";
import { wardrobeScanSystem } from "./prompts";
import { wardrobeItemSchema, wardrobeItemJsonSchema, type WardrobeScanResult } from "./schemas";

/** Identify a single clothing item from a photo for the digital wardrobe. */
export async function scanWardrobeItem(imageUrl: string): Promise<WardrobeScanResult> {
  return structuredCompletion({
    model: models.vision,
    temperature: 0.2,
    jsonSchema: wardrobeItemJsonSchema as never,
    zodSchema: wardrobeItemSchema,
    messages: [
      { role: "system", content: wardrobeScanSystem() },
      {
        role: "user",
        content: [
          { type: "text", text: "Identify the main clothing item in this photo." },
          { type: "image_url", image_url: { url: imageUrl, detail: "low" } },
        ],
      },
    ],
  });
}
