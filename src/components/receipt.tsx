import { Icon } from "@/components/icons";
import { formatPeso } from "@/lib/format";
import { ORDER_STATUS_LABEL, type OrderStatus, type Receipt } from "@/lib/order-types";
import { formatDateTime } from "@/lib/time";

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  completed: "bg-brand-50 text-brand-800",
  cancelled: "bg-well text-stone-600",
  expired: "bg-well text-stone-600",
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  return <span className={`pill ${STATUS_STYLE[status]}`}>{ORDER_STATUS_LABEL[status]}</span>;
}

/** A paper-style resibo: payment is always onsite, never online. */
export function ReceiptView({ receipt }: { receipt: Receipt }) {
  const pending = receipt.status === "pending";
  return (
    <article
      aria-label={`Receipt ${receipt.code}`}
      className="relative bg-white px-5 pt-5 pb-8 text-ink shadow-soft [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/16px_100%] print:shadow-none"
      style={{ borderRadius: "22px 22px 0 0" }}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-tight">{receipt.store.name}</p>
          {receipt.store.address && <p className="text-xs text-muted">{receipt.store.address}</p>}
        </div>
        <OrderStatusPill status={receipt.status} />
      </header>

      <div className="mt-4 text-center">
        <p className="text-xs text-muted">Order code</p>
        <p className="font-display text-3xl font-black tracking-wider">{receipt.code}</p>
        <p className="text-xs text-muted">{formatDateTime(receipt.createdAt)}</p>
      </div>

      <ul className="mt-4 space-y-2 border-y border-dashed border-stone-300 py-3 text-sm">
        {receipt.items.map((i, k) => (
          <li key={k} className="flex justify-between gap-3">
            <span className="min-w-0">
              {i.quantity} × {i.name}
              <span className="block text-xs text-muted">
                {formatPeso(i.unitPrice)} / {i.unit}
              </span>
            </span>
            <span className="shrink-0 font-semibold">{formatPeso(i.total)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="font-semibold">Total</span>
        <span className="font-display text-2xl font-black">{formatPeso(receipt.total)}</span>
      </div>

      <div className="mt-4 flex gap-3 rounded-2xl bg-brand-50 p-3 text-sm text-brand-900">
        <Icon name="store" size={20} className="mt-0.5 shrink-0 text-brand-700" />
        <div>
          <p className="font-semibold">Pay at the store</p>
          <p>Cash on pickup. There is no online payment.</p>
          {pending && (
            <p className="mt-1">
              Your items are set aside until <b>{formatDateTime(receipt.expiresAt)}</b>. Show this code at the counter.
            </p>
          )}
          {receipt.status === "completed" && receipt.closedAt && <p className="mt-1">Paid on {formatDateTime(receipt.closedAt)}.</p>}
          {(receipt.status === "cancelled" || receipt.status === "expired") && (
            <p className="mt-1">The items went back on the shelf.</p>
          )}
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-muted">
        For {receipt.customerName} · {receipt.customerPhone}
      </p>
    </article>
  );
}
