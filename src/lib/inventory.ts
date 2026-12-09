import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isStale, STOCK_LABEL, stockStatus, type StockStatus } from "./stock";

export type InventoryHit = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  quantity: number;
  status: StockStatus;
  statusLabel: string;
  lastUpdated: string;
  stale: boolean;
};

type Row = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  quantity: number;
  low_stock_threshold: number;
  updated_at: string;
};

function toHit(row: Row, now: Date): InventoryHit {
  const status = stockStatus(row.quantity, row.low_stock_threshold);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    unit: row.unit,
    price: Number(row.price),
    quantity: row.quantity,
    status,
    statusLabel: STOCK_LABEL[status],
    lastUpdated: row.updated_at,
    stale: isStale(row.updated_at, now),
  };
}

/** Fuzzy product search inside a single store. Never crosses store boundaries. */
export async function searchInventory(
  supabase: SupabaseClient,
  storeId: string,
  query: string,
  limit = 5,
): Promise<InventoryHit[]> {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  const { data, error } = await supabase.rpc("search_inventory", {
    p_store_id: storeId,
    p_query: q,
    p_limit: limit,
  });
  if (error) throw new Error(`Inventory search failed: ${error.message}`);
  const now = new Date();
  return ((data ?? []) as Row[]).map((r) => toHit(r, now));
}

export type LookupResult = {
  query: string;
  matches: InventoryHit[];
  /** In-stock products to suggest when nothing matched or matches are out of stock. */
  alternatives: InventoryHit[];
};

/**
 * Look an item up in one store's inventory. If nothing is available, suggest
 * in-stock products from the same category (or matching any word of the query).
 */
export async function lookupItem(
  supabase: SupabaseClient,
  storeId: string,
  query: string,
): Promise<LookupResult> {
  const matches = await searchInventory(supabase, storeId, query, 5);
  if (matches.some((m) => m.quantity > 0)) return { query, matches, alternatives: [] };

  const seen = new Set(matches.map((m) => m.name.toLowerCase()));
  const alternatives: InventoryHit[] = [];
  const add = (hits: InventoryHit[]) => {
    for (const h of hits) {
      if (alternatives.length >= 3) return;
      if (h.quantity > 0 && !seen.has(h.name.toLowerCase())) {
        seen.add(h.name.toLowerCase());
        alternatives.push(h);
      }
    }
  };

  const categories = [...new Set(matches.map((m) => m.category).filter(Boolean))];
  if (categories.length) {
    const { data } = await supabase
      .from("products")
      .select("id, name, category, unit, price, quantity, low_stock_threshold, updated_at")
      .eq("store_id", storeId)
      .in("category", categories)
      .gt("quantity", 0)
      .order("quantity", { ascending: false })
      .limit(6);
    const now = new Date();
    add(((data ?? []) as Row[]).map((r) => toHit(r, now)));
  }

  const words = query
    .toLowerCase()
    .split(/[^a-z0-9ñ]+/i)
    .filter((w) => w.length >= 3);
  for (const word of words) {
    if (alternatives.length >= 3) break;
    add(await searchInventory(supabase, storeId, word, 6));
  }

  return { query, matches, alternatives };
}
