import { STALE_STOCK_MS } from "./constants";

export type StockStatus = "in_stock" | "few_left" | "out_of_stock";

export function stockStatus(quantity: number, threshold: number): StockStatus {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= threshold) return "few_left";
  return "in_stock";
}

export const STOCK_LABEL: Record<StockStatus, string> = {
  in_stock: "In stock",
  few_left: "Few left",
  out_of_stock: "Out of stock",
};

export function isStale(updatedAt: string, now: Date = new Date()): boolean {
  return now.getTime() - new Date(updatedAt).getTime() > STALE_STOCK_MS;
}
