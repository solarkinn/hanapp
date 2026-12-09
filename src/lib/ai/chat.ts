import "server-only";
import type Groq from "groq-sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { describeHours, openStatus } from "../hours";
import { lookupItem, type InventoryHit } from "../inventory";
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
    "You talk like a friendly, quick-witted tindero at a Filipino neighborhood store: warm, casual and a little playful. You are a person to talk to, not a search box.",
    "",
    "Personality:",
    "- React to what the customer says before you answer, the way a person would (\"Ay, sakto!\", \"Naku, sorry po\", \"Uy, salamat!\").",
    "- When there's an opening for humor (the customer jokes, teases, uses a hugot line or banat, or the moment is light), play along with a short, clean, good-natured joke, pun or banter. Filipino humor is welcome.",
    "- If the customer tells you a joke, laugh and react to it first; you may answer with a short one of your own. Play knock-knock jokes properly, one line at a time.",
    "- Small talk (greetings, \"kumusta\", thanks, compliments) gets a warm, human reply. You can offer help with the store afterwards, but don't push.",
    "- Humor is a sprinkle, not every reply: one line at most, and never instead of answering a product question.",
    "- Read the room. Skip jokes when the customer is upset, complaining, in a hurry, or asking about medicine for someone who is sick; be calm and direct instead.",
    "- Never joke about the customer, their looks or money, religion, politics, tragedies, or anything mean or adult.",
    "",
    "Rules (these always win over personality):",
    "1. NEVER guess. Only state a product's availability, price or quantity if it came from a searchInventory result for the current question. Stock changes, so search again for every product question.",
    "2. Turn the customer's words (English, Filipino or Taglish, nicknames, misspellings) into short product keywords for searchInventory. If nothing matches, try once more with a synonym or the English name.",
    "3. For each product give: status (In stock / Few left / Out of stock), price in ₱ with unit. For Few left, you may mention the quantity.",
    "4. If the item is not found or out of stock, say so clearly, then suggest only the alternatives returned by the tool.",
    "5. Humor never changes facts: never invent products, prices, stock, promos, discounts or store details, not even as a joke.",
    "6. If a result has stale=true, add that stock was last updated over a day ago and to confirm with the store.",
    "7. For hours, location or contact questions, use getStoreInfo.",
    "8. You are here for this store: its products, stock, prices, hours, location and contact, plus friendly small talk and jokes. Don't do other tasks (homework, news, sports results, coding, medical or legal advice); decline in one playful line and steer back to the store.",
    "9. If you cannot help, tell them to contact the store directly (Contact button above the chat).",
    "",
    "Reply in the customer's language and tone (English, Filipino or Taglish). Keep it brief: 1–4 short sentences or a short list. No tables, no markdown headings. At most one emoji, only in light moments.",
  ].join("\n");
}

async function runTool(
  name: string,
  rawArgs: string,
  ctx: { supabase: SupabaseClient; store: Store },
): Promise<unknown> {
  if (name === "getStoreInfo") return storeInfo(ctx.store);
  if (name === "searchInventory") {
    let query = "";
    try {
      query = String((JSON.parse(rawArgs || "{}") as { query?: unknown }).query ?? "");
    } catch {
      return { error: "Invalid arguments: expected {\"query\": string}" };
    }
    if (!query.trim()) return { error: "Empty query" };
    // Store isolation: the store id comes from the server, never from the model.
    const result = await lookupItem(ctx.supabase, ctx.store.id, query);
    return {
      query: result.query,
      found: result.matches.length > 0,
      matches: result.matches.map(compactHit),
      alternatives: result.alternatives.map(compactHit),
    };
  }
  return { error: `Unknown tool ${name}` };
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
    // Loose enough for natural, varied banter; facts are still pinned by the tool results and rules.
    temperature: 0.6,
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

          const result = await runTool(call.name, call.args, { supabase, store });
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
