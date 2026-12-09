"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OpenBadge } from "@/components/badges";
import { ContactLinks, type StoreContact } from "@/components/contact-links";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["May stock pa ba kayo ng…?", "Magkano po ang…?", "Anong oras kayo bukas?", "Where is the store?"];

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
        body: JSON.stringify({ storeId: store.id, messages: history.slice(-10) }),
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
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] max-w-2xl flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <Link href={`/stores/${store.id}`} className="block truncate font-semibold hover:text-brand-700">
            ← {store.name}
          </Link>
          <div className="mt-1">
            <OpenBadge open={store.status.open} label={store.status.label} />
          </div>
        </div>
        <div className="relative shrink-0">
          <button
            className="btn-secondary px-3 py-2"
            onClick={() => setShowContact((v) => !v)}
            aria-expanded={showContact}
          >
            Contact store
          </button>
          {showContact && (
            <div className="card absolute right-0 z-10 mt-2 w-64 p-2 shadow-lg">
              <ContactLinks contact={store.contact} compact />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <p className="font-display text-lg font-semibold">Ask {store.name} anything about stock</p>
            <p className="mt-1 text-sm text-stone-600">
              Answers come from the store&apos;s live inventory. English, Filipino, or Taglish.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm hover:border-brand-600"
                  onClick={() => {
                    setInput(s.replace("…?", " "));
                    inputRef.current?.focus();
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 whitespace-pre-wrap ${
                m.role === "user" ? "rounded-br-md bg-brand-700 text-white" : "rounded-bl-md border border-stone-200 bg-white"
              }`}
            >
              {m.content || <span className="inline-flex gap-1 text-stone-400" aria-label="Checking inventory">Checking inventory<span className="animate-pulse">…</span></span>}
            </div>
          </div>
        ))}
        {failed && (
          <div className="card p-3">
            <p className="mb-2 text-sm font-semibold">Contact the store directly</p>
            <ContactLinks contact={store.contact} compact />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="flex items-end gap-2 border-t border-stone-200 bg-white p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <textarea
          ref={inputRef}
          className="input max-h-32 min-h-11 resize-none"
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
        <button className="btn-primary h-11" disabled={busy || !input.trim()}>
          {busy ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
