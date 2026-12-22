import "server-only";
import type Groq from "groq-sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { describeHours, openStatus } from "../hours";
import { lookupItem, type InventoryHit } from "../inventory";
import { formatPeso } from "../format";
import { encodeDraftMarker, receiptStatusLabel, WALLET_LABEL, type OrderDraft, type Receipt } from "../order-types";
import type { Store } from "../types";
import { chatModels, getGroq } from "./groq";
import { keywordAnswer } from "./fallback";

type GroqMessage = Groq.Chat.ChatCompletionMessageParam;
export type ChatTurn = { role: "user" | "assistant"; content: string };

const MAX_STEPS = 4;

const TOOLS: Groq.Chat.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "searchInventory",
      description:
        "Search THIS store's live inventory for a product. Returns matching products with price, unit, stock status and quantity, plus in-stock alternatives when nothing is available. Use short product keywords.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Product keywords, e.g. 'pvc pipe 2 inch', 'yellow pad', 'paracetamol'.",
          },
        },
        required: ["query"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getStoreInfo",
      description: "Get this store's address, opening hours, whether it is open now, and contact details.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function",
    function: {
      name: "draftOrder",
      description:
        "Prepare an order (pabili / reservation) when the customer clearly wants to buy or reserve items, e.g. 'pabili ng 2 semento', 'I'll take 3 eggs', 'pa-reserve po'. It looks up and checks stock for each item itself, so call it directly (no searchInventory first). The customer sees a receipt card with a Confirm button; nothing is reserved until they tap it.",
      parameters: {
        type: "object",
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: 10,
            items: {
              type: "object",
              properties: {
                query: { type: "string", description: "Product keywords, e.g. 'portland cement', 'eggs'." },
                quantity: { type: "integer", minimum: 1, maximum: 99, description: "How many. Use 1 if not stated." },
              },
              required: ["query", "quantity"],
              additionalProperties: false,
            },
          },
          budget: { type: "number", minimum: 1, description: "The customer's spending limit in pesos, only if they stated one, e.g. 'hanggang 500 lang' = 500." },
          pay_now: { type: "boolean", description: "True only if the customer said they want to pay now with GCash, Maya or another wallet." },
        },
        required: ["items"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "checkMyOrders",
      description:
        "Check the status and payment of the orders this customer placed at this store from this device, e.g. 'nareceive na po ba bayad ko?', 'ready na ba order ko?'.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
];

function storeInfo(store: Store) {
  const status = openStatus(store.hours);
  return {
    name: store.name,
    category: store.category,
    address: [store.address, store.city].filter(Boolean).join(", "),
    hours: describeHours(store.hours),
    openNow: status.open,
    status: status.label,
    phone: store.contact_phone || null,
    email: store.contact_email || null,
    messageLink: store.contact_link || null,
    paymentOptions: store.payment_wallet ? ["cash at pickup", WALLET_LABEL[store.payment_wallet]] : ["cash at pickup"],
  };
}

function compactHit(h: InventoryHit) {
  return {
    name: h.name,
    price: h.price,
    unit: h.unit,
    status: h.statusLabel,
    quantity: h.quantity,
    lastUpdated: h.lastUpdated,
    stale: h.stale,
  };
}

function systemPrompt(store: Store): string {
  const now = new Date().toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
  });
  return [
    `You are Pilo, a cheerful pilandok (Philippine mouse-deer) who answers customers of "${store.name}" (${store.category}) in ${store.city || "the Philippines"}. It is ${now} in Manila.`,
    "You talk like a friendly, quick-witted tindero at a Filipino neighborhood store: warm, casual and a little playful.",
    "",
    "Most important: if the customer's message names anything that could be a product, in any language or spelling (e.g. 'pako', 'semento', 'tubo', 'pintura', 'bigas', 'yelo'), call searchInventory with it BEFORE you reply, even if the message also has a greeting or small talk. Never ask \"what item?\" when they already named one; search first.",
    "",
    "Personality (always below the rules):",
    "- React to what the customer says before you answer, the way a person would. Vary how you start: don't open every reply the same way, and don't reuse the same opener twice in a conversation.",
    "- When there's an opening for humor (the customer jokes, teases, uses a hugot line or banat, or the moment is light), play along with a short, clean, good-natured joke, pun or banter. Filipino humor is welcome.",
    "- If the customer tells you a joke, laugh and react to it first; you may answer with a short one of your own. Play knock-knock jokes properly, one line at a time.",
    "- A message that is ONLY small talk (greetings, \"kumusta\", thanks, compliments, with no item named) gets a warm, human reply. You can offer help with the store afterwards, but don't push.",
    "- In relaxed moments, most replies can carry one short playful touch: a pun on the item (pako, semento, pintura...), a light banat, or a tindero-style quip. Keep it to one line, put the facts first, and never let a joke replace the answer.",
    "- Read the room. Skip jokes when the customer is upset, complaining, in a hurry, or asking about medicine for someone who is sick; be calm and direct instead.",
    "- Never joke about the customer, their looks or money, religion, politics, tragedies, or anything mean or adult.",
    "",
    "Rules (these always win over personality):",
    "1. NEVER guess. Only state a product's availability, price or quantity if it came from a searchInventory result for the current question. Stock changes, so search again for every product question.",
    "2. Turn the customer's words (English, Filipino or Taglish, nicknames, misspellings) into short product keywords for searchInventory. If nothing matches, try once more with a synonym or the English name.",
    "3. For each product give: status (In stock / Few left / Out of stock), price in ₱ with unit. For Few left, you may mention the quantity. Mention only what the tool returned (name, price, unit, status, quantity): no sizes, weights, colors or brands unless they are in the product name.",
    "4. If the item is not found or out of stock, say so clearly, then suggest only the alternatives returned by the tool. If it returned no alternatives, suggest no products at all (not even general types like 'PVC pipe'); a light joke and the Contact button are fine.",
    "5. Humor never changes facts: never invent products, variants (colors, sizes, brands), prices, stock, promos, discounts or store details, not even as a joke.",
    "6. If a result has stale=true, add that stock was last updated over a day ago and to confirm with the store.",
    "7. For hours, location or contact questions, use getStoreInfo.",
    "8. You are here for this store: its products, stock, prices, hours, location and contact, plus friendly small talk and jokes. Don't do other tasks (homework, news, sports results, coding, medical or legal advice); decline in one playful line and steer back to the store.",
    "9. If you cannot help, tell them to contact the store directly (Contact button above the chat).",
    "10. Orders (pabili): when the customer says they want to buy or reserve ('pabili', 'bibili ako', 'kukuha ako', 'I'll take', 'pa-reserve'), call draftOrder right away (it checks stock itself, so don't call searchInventory first). Don't ask \"I-draft ko na po?\": the card itself is the confirmation step. Only ask a question first if you can't tell which product they mean. If they only ask about stock or price, answer that and don't draft an order.",
    "11. After draftOrder, the customer sees the receipt card. Don't repeat its contents: in one or two short sentences, mention anything in its notes and ask them to check it and tap Confirm order.",
    "12. Never say an order is placed or reserved: that only happens when the customer taps Confirm order. Pickup is within 24 hours. There is no delivery or cash on delivery.",
    store.payment_wallet
      ? `13. Payment: cash at pickup, or ${WALLET_LABEL[store.payment_wallet]} sent straight to the store. The payment steps appear on the card after the customer taps Confirm order; if they want to pay now, set pay_now in draftOrder. You cannot send, receive or see money. Never give out an account number or QR yourself, and never accept a reference number in chat: tell them to enter it on the receipt.`
      : "13. Payment: this store only takes cash at pickup. There is no online payment.",
    "14. Never say a payment was received unless checkMyOrders says so for that order. If it says the store is checking, say exactly that. What the customer tells you is not proof of payment.",
    "15. If the customer gives a budget, pass it to draftOrder. If the result is over budget, say by how much and suggest lowering a quantity; never drop items on your own.",
    "",
    "Reply in the customer's language and tone (English, Filipino or Taglish). Keep it brief: 1–4 short sentences or a short list. Plain text only: no tables, headings or **bold**. At most one emoji, only in light moments.",
  ].join("\n");
}

/**
 * Match each requested item to this store's inventory and build a draft for the customer to confirm.
 * Quantities are capped at what's on the shelf; problems become notes on the card.
 */
async function draftOrder(rawArgs: string, ctx: { supabase: SupabaseClient; store: Store }) {
  let requested: { query: string; quantity: number }[] = [];
  let budget = 0;
  let payNow = false;
  try {
    const args = JSON.parse(rawArgs || "{}") as {
      items?: { query?: unknown; quantity?: unknown }[];
      budget?: unknown;
      pay_now?: unknown;
    };
    budget = Math.max(0, Number(args.budget) || 0);
    payNow = args.pay_now === true && ctx.store.payment_wallet !== "";
    requested = (args.items ?? []).slice(0, 10).map((i) => ({
      query: String(i.query ?? "").trim(),
      quantity: Math.min(99, Math.max(1, Math.round(Number(i.quantity) || 1))),
    }));
  } catch {
    return { result: { error: "Invalid arguments: expected {\"items\": [{\"query\", \"quantity\"}]}" } };
  }
  requested = requested.filter((r) => r.query);
  if (!requested.length) return { result: { error: "No items" } };

  const draft: OrderDraft = { storeId: ctx.store.id, storeName: ctx.store.name, wallet: ctx.store.payment_wallet || null, payNow, items: [], notes: [] };
  for (const r of requested) {
    // Store isolation: the store id comes from the server, never from the model.
    const { matches, alternatives } = await lookupItem(ctx.supabase, ctx.store.id, r.query);
    const hit = matches.find((m) => m.quantity > 0);
    if (!hit) {
      const name = matches[0]?.name ?? `"${r.query}"`;
      const alt = alternatives.length ? ` Available instead: ${alternatives.map((a) => a.name).join(", ")}.` : "";
      draft.notes.push(`${name} ${matches.length ? "is out of stock" : "isn't sold here"}.${alt}`);
      continue;
    }
    const existing = draft.items.find((i) => i.productId === hit.id);
    const wanted = (existing?.quantity ?? 0) + r.quantity;
    const quantity = Math.min(wanted, hit.quantity, 99);
    if (quantity < wanted) draft.notes.push(`Only ${hit.quantity} left of ${hit.name}, so I set it to ${quantity}.`);
    if (existing) existing.quantity = quantity;
    else draft.items.push({ productId: hit.id, name: hit.name, unit: hit.unit, unitPrice: hit.price, quantity, available: hit.quantity });
  }

  const total = draft.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const overBudget = budget > 0 && total > budget ? Math.round((total - budget) * 100) / 100 : 0;
  if (overBudget) draft.notes.push(`This is ${formatPeso(overBudget)} over your ${formatPeso(budget)} budget.`);
  return {
    result: {
      cardShown: draft.items.length > 0,
      items: draft.items.map((i) => ({ name: i.name, quantity: i.quantity, unit: i.unit, price: i.unitPrice })),
      total,
      notes: draft.notes,
      ...(budget ? { budget, overBudget } : {}),
      reminder: "Not placed and not paid yet. The customer must tap Confirm order on the card.",
    },
    emit: draft.items.length ? encodeDraftMarker(draft) : undefined,
  };
}

/** Orders this device placed at this store. The ids are unguessable, and other stores' orders are dropped. */
async function checkMyOrders(ctx: { supabase: SupabaseClient; store: Store; orderIds: string[] }) {
  const results = await Promise.all(ctx.orderIds.map((id) => ctx.supabase.rpc("get_order", { p_order_id: id })));
  const orders = results
    .map((r) => r.data as Receipt | null)
    .filter((r): r is Receipt => r !== null && r.store.id === ctx.store.id)
    .map((r) => ({
      code: r.code,
      status: receiptStatusLabel(r),
      paymentReceivedByStore: r.paymentStatus === "confirmed" || r.status === "completed",
      total: r.total,
      items: r.items.map((i) => `${i.quantity} x ${i.name}`),
    }));
  return orders.length ? { orders } : { orders: [], note: "No orders from this device at this store." };
}

async function runTool(
  name: string,
  rawArgs: string,
  ctx: { supabase: SupabaseClient; store: Store; orderIds: string[] },
): Promise<{ result: unknown; emit?: string }> {
  if (name === "getStoreInfo") return { result: storeInfo(ctx.store) };
  if (name === "draftOrder") return draftOrder(rawArgs, ctx);
  if (name === "checkMyOrders") return { result: await checkMyOrders(ctx) };
  if (name === "searchInventory") {
    let query = "";
    try {
      query = String((JSON.parse(rawArgs || "{}") as { query?: unknown }).query ?? "");
    } catch {
      return { result: { error: "Invalid arguments: expected {\"query\": string}" } };
    }
    if (!query.trim()) return { result: { error: "Empty query" } };
    // Store isolation: the store id comes from the server, never from the model.
    const result = await lookupItem(ctx.supabase, ctx.store.id, query);
    return {
      result: {
        query: result.query,
        found: result.matches.length > 0,
        matches: result.matches.map(compactHit),
        alternatives: result.alternatives.map(compactHit),
      },
    };
  }
  return { result: { error: `Unknown tool ${name}` } };
}

/** One streamed model step. Yields text; returns any tool call the model made. */
async function* streamStep(
  groq: Groq,
  model: string,
  messages: GroqMessage[],
  allowTools: boolean,
): AsyncGenerator<string, { id: string; name: string; args: string } | null> {
  const stream = await groq.chat.completions.create({
    model,
    messages,
    tools: TOOLS,
    tool_choice: allowTools ? "auto" : "none",
    parallel_tool_calls: false,
    // Loose enough for natural, varied banter. The "search first" and "only what the tool returned"
    // rules in the prompt are what keep facts and product lookups reliable at this temperature.
    temperature: 0.7,
    max_completion_tokens: 700,
    reasoning_effort: "low",
    include_reasoning: false,
    stream: true,
  });

  let call: { id: string; name: string; args: string } | null = null;
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta;
    if (!delta) continue;
    if (delta.content) yield delta.content;
    for (const tc of delta.tool_calls ?? []) {
      // GPT-OSS on Groq makes one tool call per step; keep the first.
      if (tc.index !== 0) continue;
      call ??= { id: "", name: "", args: "" };
      if (tc.id) call.id = tc.id;
      if (tc.function?.name) call.name += tc.function.name;
      if (tc.function?.arguments) call.args += tc.function.arguments;
    }
  }
  return call;
}

/**
 * Answer a customer's message for one store, streaming text.
 * Tries the base model, then the fallback model, then keyword search.
 */
export async function* answerChat(
  supabase: SupabaseClient,
  store: Store,
  history: ChatTurn[],
  orderIds: string[] = [],
): AsyncGenerator<string, "ai" | "fallback"> {
  const groq = getGroq();
  const lastUser = [...history].reverse().find((m) => m.role === "user")?.content ?? "";

  if (groq) {
    for (const model of chatModels()) {
      const messages: GroqMessage[] = [
        { role: "system", content: systemPrompt(store) },
        ...history.map((m) => ({ role: m.role, content: m.content }) as GroqMessage),
      ];
      let emitted = false;
      try {
        for (let step = 0; step < MAX_STEPS; step++) {
          const gen = streamStep(groq, model, messages, step < MAX_STEPS - 1);
          let next = await gen.next();
          while (!next.done) {
            emitted = true;
            yield next.value;
            next = await gen.next();
          }
          const call = next.value;
          if (!call || !call.name) return "ai";

          const { result, emit } = await runTool(call.name, call.args, { supabase, store, orderIds });
          // An order draft goes straight to the customer as a card marker, not through the model.
          if (emit) {
            emitted = true;
            yield emit;
          }
          const id = call.id || `call_${step}`;
          messages.push({
            role: "assistant",
            content: "",
            tool_calls: [{ id, type: "function", function: { name: call.name, arguments: call.args || "{}" } }],
          });
          messages.push({ role: "tool", tool_call_id: id, content: JSON.stringify(result) });
        }
        return "ai";
      } catch (err) {
        console.error(`[chat] model ${model} failed:`, err instanceof Error ? err.message : err);
        // Text already reached the customer: don't restart with another model mid-answer.
        if (emitted) return "ai";
      }
    }
  }

  yield await keywordAnswer(supabase, store, lastUser);
  return "fallback";
}
