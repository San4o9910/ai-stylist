import type { ChatCompletionMessageParam } from "openai/resources/index";
import type { ZodSchema } from "zod";
import { openai } from "./client";

type JsonSchema = { name: string; strict: boolean; schema: Record<string, unknown> };

/**
 * One place to run a structured completion: calls OpenAI with a strict JSON
 * schema, then re-validates with Zod. Throws a typed AiError on any failure so
 * callers get consistent error handling.
 */
export class AiError extends Error {
  constructor(message: string, readonly cause?: unknown) {
    super(message);
    this.name = "AiError";
  }
}

export async function structuredCompletion<T>(opts: {
  model: string;
  messages: ChatCompletionMessageParam[];
  jsonSchema: JsonSchema;
  zodSchema: ZodSchema<T>;
  temperature?: number;
}): Promise<T> {
  let raw: string | null = null;
  try {
    const res = await openai().chat.completions.create({
      model: opts.model,
      temperature: opts.temperature ?? 0.7,
      messages: opts.messages,
      response_format: { type: "json_schema", json_schema: opts.jsonSchema },
    });
    raw = res.choices[0]?.message?.content ?? null;
  } catch (err) {
    throw new AiError("The stylist is unavailable right now. Please try again.", err);
  }

  if (!raw) throw new AiError("Empty response from the stylist model.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new AiError("Could not parse the stylist's response.", err);
  }

  const result = opts.zodSchema.safeParse(parsed);
  if (!result.success) {
    throw new AiError("The stylist returned an unexpected result.", result.error);
  }
  return result.data;
}
