import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { chatModels, getGroq } from "./ai/groq";
import { formatPeso } from "./format";
import { STOCK_LABEL, stockStatus, type StockStatus } from "./stock";
import { manilaDayRange } from "./time";
import type { Product, Sale, Store } from "./types";

export type ReportTotals = {
  storeName: string;
  storeAddress: string;
  date: string;
  totalSales: number;
  transactions: number;
  itemsSold: number;
  perProduct: { name: string; unit: string; quantity: number; revenue: number }[];
  topSellers: { name: string; unit: string; quantity: number; revenue: number }[];
  stock: { name: string; unit: string; quantity: number; threshold: number; status: StockStatus; statusLabel: string }[];
  lowStock: { name: string; unit: string; quantity: number; threshold: number }[];
  outOfStock: { name: string; unit: string }[];
};

export const AiSummarySchema = z.object({
  summary: z.string().min(1).max(800),
  highlights: z.array(z.string().min(1).max(200)).max(4),
  restockSuggestions: z
    .array(z.object({ product: z.string().min(1).max(120), suggestion: z.string().min(1).max(200) }))
    .max(8),
});
export type AiSummary = z.infer<typeof AiSummarySchema> & { source: "ai" | "template" };

const round2 = (n: number) => Math.round(n * 100) / 100;

/** All report numbers, computed in code from the database (never by the AI). */
export async function computeReport(supabase: SupabaseClient, store: Store, date: string): Promise<ReportTotals> {
  const { start, end } = manilaDayRange(date);

  const [salesRes, productsRes, movesRes] = await Promise.all([
    supabase
      .from("sales")
      .select("product_id, product_name, quantity, unit_price, total, sold_at")
      .eq("store_id", store.id)
      .gte("sold_at", start)
      .lt("sold_at", end),
    supabase
      .from("products")
      .select("id, name, unit, quantity, low_stock_threshold, created_at")
      .eq("store_id", store.id)
      .lt("created_at", end)
      .order("name"),
    supabase.from("stock_movements").select("product_id, delta").eq("store_id", store.id).gte("created_at", end),
  ]);
  for (const r of [salesRes, productsRes, movesRes]) {
    if (r.error) throw new Error(r.error.message);
  }

  const sales = (salesRes.data ?? []) as Pick<Sale, "product_id" | "product_name" | "quantity" | "unit_price" | "total">[];
  const products = (productsRes.data ?? []) as Pick<
    Product,
    "id" | "name" | "unit" | "quantity" | "low_stock_threshold"
  >[];
  const unitOf = new Map(products.map((p) => [p.id, p.unit]));

  const byProduct = new Map<string, { name: string; unit: string; quantity: number; revenue: number }>();
  for (const s of sales) {
    const key = s.product_id ?? `name:${s.product_name}`;
    const row = byProduct.get(key) ?? {
      name: s.product_name,
      unit: (s.product_id && unitOf.get(s.product_id)) || "pc",
      quantity: 0,
      revenue: 0,
    };
    row.quantity += s.quantity;
    row.revenue = round2(row.revenue + Number(s.total));
    byProduct.set(key, row);
  }
  const perProduct = [...byProduct.values()].sort((a, b) => b.revenue - a.revenue);
  const topSellers = [...perProduct].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue).slice(0, 5);

  // End-of-day stock = current stock minus every change made after the day ended.
  const laterDelta = new Map<string, number>();
  for (const m of (movesRes.data ?? []) as { product_id: string; delta: number }[]) {
    laterDelta.set(m.product_id, (laterDelta.get(m.product_id) ?? 0) + m.delta);
  }
  const stock = products.map((p) => {
    const quantity = Math.max(0, p.quantity - (laterDelta.get(p.id) ?? 0));
    const status = stockStatus(quantity, p.low_stock_threshold);
    return { name: p.name, unit: p.unit, quantity, threshold: p.low_stock_threshold, status, statusLabel: STOCK_LABEL[status] };
  });

  return {
    storeName: store.name,
    storeAddress: [store.address, store.city].filter(Boolean).join(", "),
    date,
    totalSales: round2(sales.reduce((sum, s) => sum + Number(s.total), 0)),
    transactions: sales.length,
    itemsSold: sales.reduce((sum, s) => sum + s.quantity, 0),
    perProduct,
    topSellers,
    stock,
    lowStock: stock
      .filter((s) => s.status === "few_left")
      .map(({ name, unit, quantity, threshold }) => ({ name, unit, quantity, threshold })),
    outOfStock: stock.filter((s) => s.status === "out_of_stock").map(({ name, unit }) => ({ name, unit })),
  };
}

/** Plain summary built from the numbers alone; used when the AI is unavailable or returns bad JSON. */
export function templateSummary(t: ReportTotals): AiSummary {
  const top = t.topSellers[0];
  const summary =
    t.transactions === 0
      ? `No sales were recorded on this day.`
      : `${t.storeName} made ${formatPeso(t.totalSales)} from ${t.transactions} sale${t.transactions === 1 ? "" : "s"} (${t.itemsSold} items).` +
        (top ? ` The top seller was ${top.name} (${top.quantity} ${top.unit}).` : "");
  return {
    source: "template",
    summary,
    highlights: [
      ...(t.outOfStock.length ? [`${t.outOfStock.length} product(s) are out of stock.`] : []),
      ...(t.lowStock.length ? [`${t.lowStock.length} product(s) are running low.`] : []),
    ],
    restockSuggestions: [
      ...t.outOfStock.map((p) => ({ product: p.name, suggestion: "Out of stock: restock soon." })),
      ...t.lowStock.map((p) => ({ product: p.name, suggestion: `Only ${p.quantity} ${p.unit} left: consider restocking.` })),
    ].slice(0, 8),
  };
}

/**
 * AI-written summary and restock suggestions. The model only phrases what the
 * computed numbers say; output is Zod-validated, retried once, else templated.
 */
export async function summarizeReport(t: ReportTotals): Promise<AiSummary> {
  const groq = getGroq();
  if (!groq) return templateSummary(t);

  const data = {
    store: t.storeName,
    date: t.date,
    totalSalesPHP: t.totalSales,
    transactions: t.transactions,
    itemsSold: t.itemsSold,
    topSellers: t.topSellers,
    lowStock: t.lowStock,
    outOfStock: t.outOfStock,
  };
  const known = new Set(t.stock.map((s) => s.name.toLowerCase()));
  const prompt =
    "You write the summary section of a small Philippine store's Daily Sales Report. " +
    "Use ONLY the numbers in the data; do not calculate new totals or invent products. " +
    'Return JSON: {"summary": string (2-3 plain sentences for a busy owner), ' +
    '"highlights": string[] (max 3 short points), ' +
    '"restockSuggestions": [{"product": exact product name from lowStock/outOfStock/topSellers, "suggestion": short advice}] (max 6)}. ' +
    "Use simple English with Filipino-friendly wording. Money in ₱.";

  for (const model of chatModels()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: prompt },
            { role: "user", content: JSON.stringify(data) },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
          max_completion_tokens: 900,
          reasoning_effort: "low",
          include_reasoning: false,
        });
        const parsed = AiSummarySchema.safeParse(JSON.parse(res.choices[0]?.message?.content ?? ""));
        if (!parsed.success) continue; // one automatic retry on invalid output
        return {
          ...parsed.data,
          restockSuggestions: parsed.data.restockSuggestions.filter((r) => known.has(r.product.toLowerCase())),
          source: "ai",
        };
      } catch (err) {
        console.error(`[report] model ${model} failed:`, err instanceof Error ? err.message : err);
        if (!(err instanceof SyntaxError)) break; // API error: try the next model
      }
    }
  }
  return templateSummary(t);
}
