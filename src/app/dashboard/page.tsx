import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StockBadge } from "@/components/badges";
import { Icon } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { requireOwnerStore } from "@/lib/auth";
import { formatPeso } from "@/lib/format";
import { openStatus } from "@/lib/hours";
import { stockStatus } from "@/lib/stock";
import { createClient } from "@/lib/supabase/server";
import { formatTime, manilaDate } from "@/lib/time";
import { saleOptions, salesOn } from "./queries";
import { RecordSaleForm } from "./record-sale-form";

export const metadata: Metadata = { title: "Today" };

function piloTip(lowCount: number, productCount: number, salesCount: number) {
  if (!productCount) return "Add your products so I can answer customers about them.";
  if (lowCount) return `${lowCount} item${lowCount === 1 ? "" : "s"} need${lowCount === 1 ? "s" : ""} restocking. Customers will see "Few left" or "Out of stock".`;
  if (!salesCount) return "Everything is well stocked. Record each sale below and I'll keep stock up to date.";
  return "Everything is well stocked. Nice work today!";
}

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
        <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
          {status.open ? "Open now" : "Closed"} · {status.label}
        </p>
        <h1 className="mt-1 text-3xl">
          Magandang araw{user.name ? <>, <span className="text-brand-700">{user.name.split(" ")[0]}</span></> : ""}!
        </h1>
        <p className="text-stone-600">{store.name}</p>
      </div>

      {/* Pilo's tip on the teal band */}
      <section aria-label="Tip from Pilo" className="relative h-40">
        <div className="absolute inset-x-0 bottom-0 h-24 rounded-[28px] bg-brand-700" />
        <Pilo size={124} idle className="absolute bottom-0 left-2" />
        <div className="card absolute top-2 right-3 left-[136px] rounded-[20px] px-4 py-3 sm:max-w-md">
          <p className="text-sm font-bold text-brand-700">Pilo</p>
          <p className="mt-0.5 text-sm text-stone-700">{piloTip(low.length, products.length, sales.length)}</p>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Today's numbers">
        {[
          { label: "Sales today", value: formatPeso(total) },
          { label: "Transactions", value: String(sales.length) },
          { label: "Items sold", value: String(items) },
        ].map((k) => (
          <div key={k.label} className="card p-3 sm:p-5">
            <p className="text-xs text-muted sm:text-sm">{k.label}</p>
            <p className="mt-1 font-display text-xl font-black sm:text-3xl">{k.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-lg">Record a sale</h2>
          <RecordSaleForm products={options} />
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg">Low-stock alerts {low.length > 0 && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">{low.length}</span>}</h2>
            <Link href="/dashboard/products" className="text-sm font-semibold text-brand-700 hover:underline">Update stock</Link>
          </div>
          {low.length === 0 ? (
            <p className="text-sm text-stone-600">{products.length ? "All products are well stocked." : "No products yet."}</p>
          ) : (
            <ul className="divide-y divide-line">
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
          <h2 className="text-lg">Today&apos;s sales</h2>
          <Link href="/dashboard/sales" className="text-sm font-semibold text-brand-700 hover:underline">See all</Link>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-stone-600">No sales recorded yet today.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {sales.slice(0, 5).map((s) => (
              <li key={s.id} className="flex justify-between gap-2 py-2">
                <span className="truncate">{s.quantity} × {s.product_name}</span>
                <span className="shrink-0 text-stone-600">{formatPeso(Number(s.total))} · {formatTime(s.sold_at)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link href={`/dashboard/reports?date=${today}`} className="btn-secondary mt-4 w-full">
          <Icon name="report" size={18} className="text-brand-700" />
          Daily Sales Report
        </Link>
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
