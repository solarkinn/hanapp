import type { Metadata } from "next";
import { Suspense } from "react";
import { openStatus } from "@/lib/hours";
import { getStore } from "../data";
import { Chat } from "./chat";

export const metadata: Metadata = { title: "Chat" };

async function ChatLoader({ params }: { params: PageProps<"/stores/[id]/chat">["params"] }) {
  const store = await getStore((await params).id);
  return (
    <Chat
      store={{
        id: store.id,
        name: store.name,
        category: store.category,
        status: openStatus(store.hours),
        contact: { contact_phone: store.contact_phone, contact_email: store.contact_email, contact_link: store.contact_link },
      }}
    />
  );
}

export default function ChatPage({ params }: PageProps<"/stores/[id]/chat">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-8 h-96 max-w-2xl animate-pulse rounded-2xl bg-stone-100" />}>
      <ChatLoader params={params} />
    </Suspense>
  );
}
