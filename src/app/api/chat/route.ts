import { z } from "zod";
import { answerChat } from "@/lib/ai/chat";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "@/lib/types";

const Body = z.object({
  storeId: z.uuid(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(20),
  // Orders this device placed, so Pilo can check on them.
  orderIds: z.array(z.uuid()).max(10).catch([]),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response("Invalid request", { status: 400 });

  const supabase = await createClient();
  const { data: store } = await supabase.from("stores").select("*").eq("id", parsed.data.storeId).maybeSingle();
  if (!store) return new Response("Store not found", { status: 404 });

  // Keep prompts short: only the latest turns, and drop empty assistant placeholders.
  const history = parsed.data.messages.filter((m) => m.content.trim()).slice(-10);
  if (history.at(-1)?.role !== "user") return new Response("Last message must be from the user", { status: 400 });

  const encoder = new TextEncoder();
  const gen = answerChat(supabase, store as Store, history, parsed.data.orderIds);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await gen.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (err) {
        console.error("[chat] stream failed:", err);
        controller.enqueue(encoder.encode("\nSorry, something went wrong. Please contact the store directly."));
        controller.close();
      }
    },
    cancel() {
      void gen.return("ai");
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
