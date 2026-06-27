import type { ChatCompletionMessageParam } from "openai/resources/index";
import { openai, models } from "./client";
import { chatSystem } from "./prompts";

export interface StreamChatArgs {
  profileSummary: string;
  wardrobeSummary: string;
  history: { role: "user" | "assistant"; content: string }[];
}

/**
 * Streams a stylist reply. Returns a ReadableStream of text chunks suitable for
 * a Next.js route handler response body.
 */
export async function streamStylistReply({
  profileSummary,
  wardrobeSummary,
  history,
}: StreamChatArgs): Promise<ReadableStream<Uint8Array>> {
  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: chatSystem(profileSummary, wardrobeSummary) },
    ...history.map((m) => ({ role: m.role, content: m.content }) as ChatCompletionMessageParam),
  ];

  const completion = await openai().chat.completions.create({
    model: models.text,
    temperature: 0.8,
    stream: true,
    messages,
  });

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of completion) {
          const token = chunk.choices[0]?.delta?.content;
          if (token) controller.enqueue(encoder.encode(token));
        }
      } catch (err) {
        controller.enqueue(encoder.encode("\n\n[The stylist was interrupted. Please retry.]"));
      } finally {
        controller.close();
      }
    },
  });
}
