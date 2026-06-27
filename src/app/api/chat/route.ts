import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeQuota, QuotaError } from "@/lib/billing/usage";
import { streamStylistReply } from "@/lib/ai/chat";
import { summarizeProfile } from "@/lib/profile-summary";
import { getOrCreateThread, saveMessage } from "@/lib/chat-store";

export const runtime = "nodejs";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .max(20)
    .default([]),
});

export async function POST(req: Request) {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    await consumeQuota(user.id, plan, "CHAT");
  } catch (err) {
    if (err instanceof QuotaError) {
      return NextResponse.json({ error: err.message, code: err.reason }, { status: 429 });
    }
    throw err;
  }

  const wardrobe = await prisma.wardrobeItem.findMany({
    where: { userId: user.id },
    take: 15,
    orderBy: { createdAt: "desc" },
  });
  const wardrobeSummary =
    wardrobe.map((w) => `${w.name} (${w.category.toLowerCase()})`).join(", ") || "none added yet";

  // Persist the user's message immediately so the thread survives reloads.
  const threadId = await getOrCreateThread(user.id);
  await saveMessage(threadId, "user", parsed.data.message);

  const source = await streamStylistReply({
    profileSummary: summarizeProfile(user.profile),
    wardrobeSummary,
    history: [...parsed.data.history, { role: "user", content: parsed.data.message }],
  });

  // Tee the stream: forward tokens to the client while accumulating the full
  // reply so we can persist the assistant message once streaming completes.
  let full = "";
  const decoder = new TextDecoder();
  const capture = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      full += decoder.decode(chunk, { stream: true });
      controller.enqueue(chunk);
    },
    async flush() {
      if (full.trim()) await saveMessage(threadId, "assistant", full).catch(() => {});
    },
  });

  return new Response(source.pipeThrough(capture), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
