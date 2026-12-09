import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatPeso } from "../format";
import { describeHours, openStatus } from "../hours";
import { lookupItem, type InventoryHit } from "../inventory";
import type { Store } from "../types";

// Words that carry no product meaning in English / Filipino / Taglish questions.
const FILLER = new Set(
  (
    "may meron mayroon ba kayo kayong ninyong nyong po pong pa ng nang na nga yung yong iyong ang mga sa si available stock stocks " +
    "do does you have has is are there any got sell selling ko kong gusto bumili bibili " +
    "pwede puwede pede paki hanap hanapin need want looking for i a an the of please pls " +
    "how much magkano presyo price wala nyo ninyo inyo dito diyan dyan tanong lang hello hi good"
  ).split(" "),
);

const STORE_INFO_WORDS =
  /\b(hours?|open|close[ds]?|bukas|sarado|oras|anong oras|address|saan|where|location|located|contact|number|numero|phone|tawag|email)\b/i;

export function extractKeywords(message: string): string {
  return message
    .toLowerCase()
    .replace(/[?!.,"']/g, " ")
    .split(/\s+/)
    .filter((w) => w && !FILLER.has(w))
    .join(" ")
    .trim();
}

function line(h: InventoryHit): string {
  const note = h.status === "few_left" ? ` (${h.quantity} ${h.unit} left)` : "";
  return `• ${h.name}: ${h.statusLabel}${note}, ${formatPeso(h.price)}/${h.unit}`;
}

/** Deterministic answer used when the AI is unavailable. Numbers come straight from the database. */
export async function keywordAnswer(supabase: SupabaseClient, store: Store, message: string): Promise<string> {
  const prefix = "⚡ Quick search mode (the AI assistant is busy right now).\n";
  const keywords = extractKeywords(message);

  if (STORE_INFO_WORDS.test(message) && keywords.split(" ").length <= 3) {
    const status = openStatus(store.hours);
    return (
      prefix +
      `${store.name} is ${status.open ? "open" : "closed"} now (${status.label}).\n` +
      `Hours: ${describeHours(store.hours)}\n` +
      `Address: ${[store.address, store.city].filter(Boolean).join(", ") || "not listed"}` +
      (store.contact_phone ? `\nContact: ${store.contact_phone}` : "")
    );
  }

  if (!keywords) {
    return prefix + "Please type the item you're looking for, e.g. \"2-inch PVC pipe\" or \"yellow pad\".";
  }

  const result = await lookupItem(supabase, store.id, keywords);
  const parts: string[] = [];
  if (result.matches.length) {
    parts.push(`Here's what ${store.name} has for "${keywords}":`, ...result.matches.slice(0, 4).map(line));
    if (result.matches.some((m) => m.stale)) {
      parts.push("Note: some stock was last updated over a day ago, so please confirm with the store.");
    }
  } else {
    parts.push(`Sorry, I couldn't find "${keywords}" at ${store.name}.`);
  }
  if (result.alternatives.length) {
    parts.push("In-stock alternatives:", ...result.alternatives.map(line));
  }
  if (!result.matches.length && !result.alternatives.length) {
    parts.push("You can contact the store directly using the Contact button above.");
  }
  return prefix + parts.join("\n");
}
