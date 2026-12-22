"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OpenBadge } from "@/components/badges";
import { ContactLinks, type StoreContact } from "@/components/contact-links";
import { Icon } from "@/components/icons";
import { Pilo, PiloAvatar } from "@/components/pilo";
import { savedOrderIds } from "@/lib/order-device";
import { splitMessage, stripDraftMarkers } from "@/lib/order-types";
import { OrderDraftCard } from "./order-draft-card";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["May stock pa ba kayo ng…?", "Magkano po ang…?", "Pabili po ng…", "Anong oras kayo bukas?"];

export function Chat({
  store,
}: {
  store: {
    id: string;
    name: string;
    category: string;
    status: { open: boolean; label: string };
    contact: StoreContact;
  };
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [failed, setFailed] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history: Msg[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setFailed(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Order cards travel as markers in the text; the model only needs to know one was shown.
        body: JSON.stringify({
          storeId: store.id,
          orderIds: savedOrderIds().slice(0, 10),
          messages: history.slice(-10).map((m) => ({ ...m, content: stripDraftMarkers(m.content) })),
        }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text().catch(() => "Request failed"));

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("Empty reply");
    } catch {
      setFailed(true);
      setMessages([
        ...history,
        { role: "assistant", content: "Sorry, I couldn't get an answer right now. You can contact the store directly." },
      ]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-2xl flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
        <Link
          href={`/stores/${store.id}`}
          aria-label={`Back to ${store.name}`}
          className="glass spring grid size-11 shrink-0 place-items-center rounded-full"
        >
          <Icon name="back" size={18} strokeWidth={2.2} />
        </Link>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate font-display text-lg font-extrabold">{store.name}</p>
          <OpenBadge open={store.status.open} label={store.status.label} />
        </div>
        <div className="relative shrink-0">
          <button
            className="glass spring grid size-11 place-items-center rounded-full text-brand-700"
            onClick={() => setShowContact((v) => !v)}
            aria-expanded={showContact}
            aria-label="Contact the store"
          >
            <Icon name="phone" size={18} />
          </button>
          {showContact && (
            <div className="card absolute right-0 z-10 mt-2 w-64 p-2">
              <ContactLinks contact={store.contact} compact />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex flex-col items-center py-4 text-center">
            <Pilo size={120} idle />
            <p className="mt-3 font-display text-xl font-extrabold">Hi! I&apos;m Pilo.</p>
            <p className="mt-1 max-w-sm text-sm text-stone-600">
              Ask me what {store.name} has in stock. I read their live inventory. English, Filipino, or Taglish.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="glass spring min-h-10 rounded-full px-4 text-sm font-semibold text-brand-800"
                  onClick={() => {
                    setInput(s.replace(/…\??$/, " "));
                    inputRef.current?.focus();
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[80%] rounded-[20px] rounded-br-md bg-brand-700 px-4 py-2.5 whitespace-pre-wrap text-white">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={i} className="flex items-end gap-2">
              <PiloAvatar idle={!m.content} />
              {m.content ? (
                <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                  {splitMessage(m.content).map((part, k) =>
                    part.type === "draft" ? (
                      <OrderDraftCard key={k} draft={part.draft} />
                    ) : (
                      <div key={k} className="card max-w-[85%] rounded-[20px] rounded-bl-md px-4 py-2.5 whitespace-pre-wrap">
                        {part.text}
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <div className="card flex gap-1.5 rounded-full px-4 py-3.5" role="status" aria-label="Pilo is checking the inventory">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="size-2 animate-blink-dot rounded-full bg-stone-400" style={{ animationDelay: `${d * 0.2}s` }} />
                  ))}
                </div>
              )}
            </div>
          ),
        )}
        {failed && (
          <div className="card p-3">
            <p className="mb-2 text-sm font-semibold">Contact the store directly</p>
            <ContactLinks contact={store.contact} compact />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="glass m-3 mt-1 flex items-end gap-2 rounded-[26px] p-1.5 pl-4"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <textarea
          ref={inputRef}
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base outline-none placeholder:text-stone-400"
          rows={1}
          value={input}
          maxLength={500}
          placeholder='e.g. "May 2-inch PVC pipe kayo?"'
          aria-label="Your question"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        <button
          className="spring grid size-11 shrink-0 place-items-center rounded-full bg-brand-700 text-white disabled:opacity-40"
          disabled={busy || !input.trim()}
          aria-label={busy ? "Waiting for Pilo" : "Send"}
        >
          <Icon name="send" size={18} strokeWidth={2.4} />
        </button>
      </form>
    </div>
  );
}
