import { STOCK_LABEL, type StockStatus } from "@/lib/stock";

const STOCK_STYLE: Record<StockStatus, string> = {
  in_stock: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  few_left: "bg-amber-50 text-amber-800 ring-amber-200",
  out_of_stock: "bg-red-50 text-red-700 ring-red-200",
};

export function StockBadge({ status }: { status: StockStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${STOCK_STYLE[status]}`}>
      {STOCK_LABEL[status]}
    </span>
  );
}

export function OpenBadge({ open, label }: { open: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        open ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-stone-100 text-stone-600 ring-stone-200"
      }`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${open ? "bg-emerald-500" : "bg-stone-400"}`} />
      {open ? "Open" : "Closed"}
      <span className="font-normal">· {label}</span>
    </span>
  );
}
