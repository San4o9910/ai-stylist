import { models } from "./client";
import { structuredCompletion } from "./complete";
import { styleAnalysisSystem, PROMPT_VERSION } from "./prompts";
import { styleAnalysisSchema, styleAnalysisJsonSchema, type StyleAnalysisResult } from "./schemas";

export type StyleAnalysisOutput = StyleAnalysisResult & { modelVersion: string };

/**
 * Vision analysis of a selfie -> structured style profile.
 * `imageUrl` should be a short-lived signed URL to the user's private photo.
 */
export async function analyzeStyleFromImage(imageUrl: string): Promise<StyleAnalysisOutput> {
  const result = await structuredCompletion({
    model: models.vision,
    temperature: 0.6,
    jsonSchema: styleAnalysisJsonSchema as never,
    zodSchema: styleAnalysisSchema,
    messages: [
      { role: "system", content: styleAnalysisSystem() },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze the clothing style and color direction in this photo and produce my style profile.",
          },
          { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
        ],
      },
    ],
  });

  return { ...result, modelVersion: `${models.vision}@${PROMPT_VERSION}` };
}
