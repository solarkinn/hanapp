"use server";

import { z } from "zod";
import { normalizePhone, type Receipt } from "@/lib/order-types";
import { createClient } from "@/lib/supabase/server";

type Result = { receipt: Receipt; error?: never } | { error: string; receipt?: never };

const PlaceOrder = z.object({
  storeId: z.uuid(),
  items: z
    .array(z.object({ productId: z.uuid(), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Add at least one item")
    .max(20),
  name: z.string().trim().min(1, "Enter your name").max(80),
  phone: z.string().max(20),
});

async function readReceipt(supabase: Awaited<ReturnType<typeof createClient>>, id: string): Promise<Receipt | null> {
  const { data } = await supabase.rpc("get_order", { p_order_id: id });
  return (data as Receipt | null) ?? null;
}

/** Reserve the items. Prices and stock are checked again in the database; payment happens at the store. */
export async function placeOrder(input: z.input<typeof PlaceOrder>): Promise<Result> {
  const parsed = PlaceOrder.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the order details" };
  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { error: "Enter a valid mobile number, e.g. 0917 123 4567" };

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("place_order", {
    p_store_id: parsed.data.storeId,
    p_items: parsed.data.items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
    p_name: parsed.data.name,
    p_phone: phone,
  });
  if (error || !id) return { error: error?.message ?? "Couldn't place the order. Please try again." };

  const receipt = await readReceipt(supabase, id as string);
  return receipt ? { receipt } : { error: "Order placed, but the receipt couldn't load. Check My orders." };
}

/** Cancel a pending order and put its stock back. Guests prove it's theirs with the order's phone number. */
export async function cancelOrder(orderId: string, phone?: string): Promise<Result> {
  if (!z.uuid().safeParse(orderId).success) return { error: "Order not found" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_order", {
    p_order_id: orderId,
    p_phone: phone ? normalizePhone(phone) : null,
  });
  if (error) return { error: error.message };
  const receipt = await readReceipt(supabase, orderId);
  return receipt ? { receipt } : { error: "Order not found" };
}

/** The signed-in customer's orders plus any this device placed as a guest, newest first. */
export async function listOrders(localIds: string[]): Promise<Receipt[]> {
  const supabase = await createClient();
  const ids = new Set(localIds.filter((id) => z.uuid().safeParse(id).success).slice(0, 30));

  const { data: auth } = await supabase.auth.getUser();
  if (auth.user) {
    const { data } = await supabase
      .from("orders")
      .select("id")
      .eq("customer_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(30);
    for (const row of data ?? []) ids.add(row.id as string);
  }

  const receipts = await Promise.all([...ids].map((id) => readReceipt(supabase, id)));
  return receipts
    .filter((r): r is Receipt => r !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
