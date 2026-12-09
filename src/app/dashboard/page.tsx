import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StockBadge } from "@/components/badges";
import { requireOwnerStore } from "@/lib/auth";
import { formatPeso } from "@/lib/format";
import { openStatus } from "@/lib/hours";
import { stockStatus } from "@/lib/stock";
import { createClient } from "@/lib/supabase/server";
import { formatTime, manilaDate } from "@/lib/time";
import { saleOptions, salesOn } from "./queries";
import { RecordSaleForm } from "./record-sale-form";

export const metadata: Metadata = { title: "Today" };

async function Overview() {
  const { user, store } = await requireOwnerStore();
  const supabase = await createClient();
  const today = manilaDate();
  const [sales, { products, options }] = await Promise.all([salesOn(supabase, store.id, today), saleOptions(supabase, store.id)]);

  const total = sales.reduce((s, x) => s + Number(x.total), 0);
  const items = sales.reduce((s, x) => s + x.quantity, 0);
  const low = products
    .filter((p) => p.quantity <= p.low_stock_threshold)
    .sort((a, b) => a.quantity - b.quantity);
  const status = openStatus(store.hours);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-stone-500">{status.open ? "Open now" : "Closed"} · {status.label}</p>
        <h1 className="text-2xl font-bold">Magandang araw{user.name ? `, ${user.name.split(" ")[0]}` : ""}!</h1>
        <p className="text-stone-600">{store.name}</p>
      </div>

      <section className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Today's numbers">
        {[
          { label: "Sales today", value: formatPeso(total) },
          { label: "Transactions", value: String(sales.length) },
          { label: "Items sold", value: String(items) },
        ].map((k) => (
          <div key={k.label} className="card p-3 sm:p-5">
            <p className="text-xs text-stone-500 sm:text-sm">{k.label}</p>
            <p className="mt-1 font-display text-lg font-semibold sm:text-2xl">{k.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Record a sale</h2>
          <RecordSaleForm products={options} />
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Low-stock alerts {low.length > 0 && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">{low.length}</span>}</h2>
            <Link href="/dashboard/products" className="text-sm font-semibold text-brand-700 hover:underline">Update stock</Link>
          </div>
          {low.length === 0 ? (
            <p className="text-sm text-stone-600">{products.length ? "All products are well stocked. 👍" : "No products yet."}</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {low.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                  <Link href={`/dashboard/products/${p.id}`} className="truncate hover:text-brand-700">{p.name}</Link>
                  <span className="flex shrink-0 items-center gap-2 text-sm">
                    {p.quantity} {p.unit}
                    <StockBadge status={stockStatus(p.quantity, p.low_stock_threshold)} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Today&apos;s sales</h2>
          <Link href="/dashboard/sales" className="text-sm font-semibold text-brand-700 hover:underline">See all</Link>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-stone-600">No sales recorded yet today.</p>
        ) : (
          <ul className="divide-y divide-stone-100 text-sm">
            {sales.slice(0, 5).map((s) => (
              <li key={s.id} className="flex justify-between gap-2 py-2">
                <span className="truncate">{s.quantity} × {s.product_name}</span>
                <span className="shrink-0 text-stone-600">{formatPeso(Number(s.total))} · {formatTime(s.sold_at)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link href={`/dashboard/reports?date=${today}`} className="btn-secondary mt-4 w-full">📄 Daily Sales Report</Link>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="space-y-4"><div className="h-16 w-64 animate-pulse rounded-xl bg-stone-100" /><div className="card h-28 animate-pulse" /><div className="card h-72 animate-pulse" /></div>}>
      <Overview />
    </Suspense>
  );
}
