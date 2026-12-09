import { STOCK_LABEL, type StockStatus } from "@/lib/stock";

const STOCK_STYLE: Record<StockStatus, string> = {
  in_stock: "bg-brand-50 text-brand-800",
  few_left: "bg-amber-100 text-amber-800",
  out_of_stock: "bg-red-100 text-red-700",
};

export function StockBadge({ status }: { status: StockStatus }) {
  return <span className={`pill ${STOCK_STYLE[status]}`}>{STOCK_LABEL[status]}</span>;
}

export function OpenBadge({ open, label }: { open: boolean; label: string }) {
  return (
    <span className={`pill ${open ? "bg-brand-50 text-brand-800" : "bg-well text-stone-600"}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${open ? "bg-brand-600" : "bg-stone-400"}`} />
      {open ? "Open" : "Closed"}
      <span className="font-normal">· {label}</span>
    </span>
  );
}
