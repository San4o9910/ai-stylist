import { prisma } from "@/lib/prisma";

/** Get the user's rolling stylist thread, creating it on first use. */
export async function getOrCreateThread(userId: string): Promise<string> {
  const existing = await prisma.chatThread.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (existing) return existing.id;

  const created = await prisma.chatThread.create({
    data: { userId },
    select: { id: true },
  });
  return created.id;
}

/** Recent messages for the user's thread, oldest-first, for hydration. */
export async function getRecentMessages(
  userId: string,
  take = 30,
): Promise<{ role: "user" | "assistant"; content: string }[]> {
  const thread = await prisma.chatThread.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (!thread) return [];

  const rows = await prisma.chatMessage.findMany({
    where: { threadId: thread.id },
    orderBy: { createdAt: "desc" },
    take,
    select: { role: true, content: true },
  });

  return rows
    .reverse()
    .map((r) => ({ role: r.role === "USER" ? "user" : "assistant", content: r.content }));
}

export async function saveMessage(
  threadId: string,
  role: "user" | "assistant",
  content: string,
) {
  await prisma.$transaction([
    prisma.chatMessage.create({
      data: { threadId, role: role === "user" ? "USER" : "ASSISTANT", content },
    }),
    prisma.chatThread.update({ where: { id: threadId }, data: { updatedAt: new Date() } }),
  ]);
}
