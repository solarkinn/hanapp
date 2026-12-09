import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { manilaDayRange } from "@/lib/time";
import type { Product, Sale } from "@/lib/types";
import type { SaleOption } from "./record-sale-form";

export async function salesOn(supabase: SupabaseClient, storeId: string, date: string): Promise<Sale[]> {
  const { start, end } = manilaDayRange(date);
  const { data } = await supabase
    .from("sales")
    .select("*")
    .eq("store_id", storeId)
    .gte("sold_at", start)
    .lt("sold_at", end)
    .order("sold_at", { ascending: false });
  return (data ?? []) as Sale[];
}

export async function saleOptions(supabase: SupabaseClient, storeId: string): Promise<{ products: Product[]; options: SaleOption[] }> {
  const { data } = await supabase.from("products").select("*").eq("store_id", storeId).order("name");
  const products = (data ?? []) as Product[];
  return {
    products,
    options: products.map((p) => ({ id: p.id, name: p.name, price: Number(p.price), unit: p.unit, quantity: p.quantity })),
  };
}
