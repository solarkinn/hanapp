// Order shapes shared by the server, the chat and the receipt UI (no server-only imports).

export type OrderStatus = "pending" | "completed" | "cancelled" | "expired";

/** A receipt as returned by the get_order database function. */
export type Receipt = {
  id: string;
  code: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  expiresAt: string;
  closedAt: string | null;
  customerName: string;
  /** Masked (••••••4567) unless the viewer owns the store. */
  customerPhone: string;
  store: { id: string; name: string; address: string; phone: string };
  items: { name: string; unit: string; quantity: number; unitPrice: number; total: number }[];
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Reserved, pay at the store",
  completed: "Paid and picked up",
  cancelled: "Cancelled",
  expired: "Expired, not picked up",
};

/** What Pilo prepares from a chat message. Nothing is reserved until the customer confirms. */
export type OrderDraft = {
  storeId: string;
  storeName: string;
  items: { productId: string; name: string; unit: string; unitPrice: number; quantity: number; available: number }[];
  /** Things Pilo could not add, e.g. "Teflon Tape is out of stock". */
  notes: string[];
};

// Pilo's draft travels inside the chat text stream as a marker line the chat UI turns into a card.
const DRAFT_MARKER = /\[\[order-draft:([A-Za-z0-9_-]+)\]\]/g;

export function encodeDraftMarker(draft: OrderDraft): string {
  const bytes = new TextEncoder().encode(JSON.stringify(draft));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  const base64 = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `\n[[order-draft:${base64}]]\n`;
}

function decodeDraft(payload: string): OrderDraft | null {
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as OrderDraft;
  } catch {
    return null;
  }
}

export type MessagePart = { type: "text"; text: string } | { type: "draft"; draft: OrderDraft };

// Chat bubbles are plain text, so drop markdown bold the model sometimes adds ("**Nail**").
const plain = (text: string) => text.replace(/\*\*/g, "");

/** Split an assistant message into text and order-draft cards. */
export function splitMessage(content: string): MessagePart[] {
  const parts: MessagePart[] = [];
  let last = 0;
  for (const m of content.matchAll(DRAFT_MARKER)) {
    const text = content.slice(last, m.index).trim();
    if (text) parts.push({ type: "text", text: plain(text) });
    const draft = decodeDraft(m[1]);
    if (draft) parts.push({ type: "draft", draft });
    last = m.index + m[0].length;
  }
  // Hide a marker that is still streaming in.
  const rest = content.slice(last).replace(/\[\[order-draft:[A-Za-z0-9_-]*$/, "").trim();
  if (rest) parts.push({ type: "text", text: plain(rest) });
  return parts;
}

/** Message text for the model's history: the card becomes a short note. */
export function stripDraftMarkers(content: string): string {
  return content.replace(DRAFT_MARKER, " (Showed the customer an order draft card.) ").replace(/\s+\n/g, "\n").trim();
}

/** Normalize a Philippine mobile number to 09XXXXXXXXX, or null if it isn't one. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  const local = digits.replace(/^\+?63/, "0");
  return /^09\d{9}$/.test(local) ? local : null;
}
