import { requireUser } from "@/lib/auth";
import { getRecentMessages } from "@/lib/chat-store";
import { StylistChat } from "@/components/stylist-chat";

export const metadata = { title: "Stylist chat · Atelier" };

export default async function ChatPage() {
  const user = await requireUser();
  const history = await getRecentMessages(user.id);

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Ask anything</p>
        <h1 className="mt-1 text-3xl">Stylist chat</h1>
      </header>
      <StylistChat initialMessages={history} />
    </div>
  );
}
