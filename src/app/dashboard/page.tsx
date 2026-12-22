import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StockBadge } from "@/components/badges";
import { Icon, type IconName } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { requireOwnerStore } from "@/lib/auth";
import { buildDashboard, type Insight, lastSevenDays, type PendingOrder } from "@/lib/dashboard";
import { formatPeso } from "@/lib/format";
import { openStatus } from "@/lib/hours";
import { createClient } from "@/lib/supabase/server";
import { formatTime, manilaDayRange } from "@/lib/time";
import type { Sale } from "@/lib/types";
import { BarChart } from "./bar-chart";
import { LiveRefresh } from "./live-refresh";
import { PendingOrders, type RefundDue, RefundsDue } from "./pending-orders";
import { saleOptions } from "./queries";
import { RecordSaleForm } from "./record-sale-form";

export const metadata: Metadata = { title: "Dashboard" };

const INSIGHT_ICON: Record<Insight["tone"], { icon: IconName; style: string }> = {
  action: { icon: "bell", style: "bg-amber-100 text-amber-800" },
  good: { icon: "box", style: "bg-brand-50 text-brand-700" },
  info: { icon: "clock", style: "bg-well text-stone-600" },
};

async function Overview() {
  const { user, store } = await requireOwnerStore();
  const supabase = await createClient();

  // Return stock from no-show orders before counting anything.
  await supabase.rpc("expire_orders", { p_store_id: store.id });
  const now = new Date();
  const days = lastSevenDays(now);
  const [{ data: salesData }, { products, options }, { data: pendingData }, { data: refundData }] = await Promise.all([
    supabase
      .from("sales")
      .select("*")
      .eq("store_id", store.id)
      .gte("sold_at", manilaDayRange(days[0]).start)
      .lt("sold_at", manilaDayRange(days[6]).end)
      .order("sold_at", { ascending: false }),
    saleOptions(supabase, store.id),
    supabase
      .from("orders")
      .select("id, code, customer_name, customer_phone, total, created_at, expires_at, payment_status, payment_ref, order_items(product_name, quantity, unit)")
      .eq("store_id", store.id)
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("orders")
      .select("id, code, customer_name, customer_phone, total")
      .eq("store_id", store.id)
      .eq("payment_status", "refund_due")
      .order("closed_at", { ascending: true }),
  ]);
  const sales = (salesData ?? []) as Sale[];
  const pending = (pendingData ?? []) as PendingOrder[];
  const d = buildDashboard({ now, sales, products, pending });
  const todays = sales.filter((s) => manilaDayRange(days[6]).start <= new Date(s.sold_at).toISOString());
  const status = openStatus(store.hours);

  const kpis = [
    {
      label: "Sales today",
      value: formatPeso(d.kpis.salesToday),
      note:
        d.kpis.vsYesterday === null
          ? "No sales yesterday by now"
          : `${d.kpis.vsYesterday >= 0 ? "▲" : "▼"} ${Math.abs(d.kpis.vsYesterday)}% vs yesterday`,
      noteStyle: d.kpis.vsYesterday !== null && d.kpis.vsYesterday < 0 ? "text-red-700" : "text-brand-700",
    },
    { label: "Transactions", value: String(d.kpis.transactions), note: `${d.kpis.itemsSold} items sold`, noteStyle: "text-muted" },
    {
      label: "Waiting for pickup",
      value: String(d.kpis.pendingCount),
      note: d.kpis.pendingCount ? `${formatPeso(d.kpis.pendingValue)} to collect` : "No orders waiting",
      noteStyle: d.kpis.pendingCount ? "text-amber-800" : "text-muted",
    },
    {
      label: "Restock soon",
      value: String(d.restock.length),
      note: d.restock.length ? "See forecast below" : "Stock is healthy",
      noteStyle: d.restock.length ? "text-amber-800" : "text-muted",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            {status.open ? "Open now" : "Closed"} · {status.label}
          </p>
          <h1 className="mt-1 text-3xl">
            Magandang araw{user.name ? <>, <span className="text-brand-700">{user.name.split(" ")[0]}</span></> : ""}!
          </h1>
          <p className="text-stone-600">{store.name}</p>
        </div>
        <LiveRefresh updatedAt={formatTime(now.toISOString())} />
      </div>

      {/* Pilo leads with the most urgent insight */}
      <section aria-label="Pilo's top insight" className="relative min-h-40 pt-2 pb-5">
        <div className="absolute inset-x-0 bottom-0 h-24 rounded-[28px] bg-brand-700" />
        <Pilo size={124} idle className="absolute bottom-0 left-2" />
        <div className="card relative mr-3 ml-[136px] rounded-[20px] px-4 py-3 max-[359px]:ml-[116px] sm:max-w-md">
          <p className="text-sm font-bold text-brand-700">Pilo</p>
          <p className="mt-0.5 text-sm text-stone-700">{d.insights[0].text}</p>
        </div>
      </section>

      {!store.photo_path && (
        <Link href="/dashboard/store" className="card spring flex items-center gap-3 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Icon name="camera" size={22} />
          </span>
          <span className="text-sm">
            <span className="block font-semibold">Add a photo of your store</span>
            <span className="text-stone-600">It helps customers recognize the place when they arrive.</span>
          </span>
        </Link>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Today's numbers">
        {kpis.map((k) => (
          <div key={k.label} className="card @container p-4">
            <p className="text-xs text-muted sm:text-sm">{k.label}</p>
            <p className="mt-1 font-display text-[clamp(1rem,15cqi,1.875rem)] font-black">{k.value}</p>
            <p className={`mt-0.5 text-xs font-semibold ${k.noteStyle}`}>{k.note}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="orders-title">
          <h2 id="orders-title" className="mb-1 text-lg">
            Orders to prepare
            {d.kpis.pendingCount > 0 && <span className="pill ml-2 bg-amber-100 align-middle text-amber-900">{d.kpis.pendingCount}</span>}
          </h2>
          <p className="mb-2 text-xs text-muted">{store.payment_wallet ? "Customers pay by wallet, or in cash at pickup." : "Customers pay in cash at pickup."}</p>
          <RefundsDue orders={(refundData ?? []) as RefundDue[]} />
          <PendingOrders orders={pending} now={now.getTime()} />
        </section>

        <section className="card p-5" aria-labelledby="insights-title">
          <h2 id="insights-title" className="mb-3 text-lg">Pilo&apos;s insights</h2>
          <ul className="space-y-3">
            {d.insights.map((i) => (
              <li key={i.text} className="flex gap-3 text-sm">
                <span className={`grid size-8 shrink-0 place-items-center rounded-full ${INSIGHT_ICON[i.tone].style}`}>
                  <Icon name={INSIGHT_ICON[i.tone].icon} size={16} />
                </span>
                <span className="pt-1.5 text-stone-700">{i.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="hourly-title">
          <h2 id="hourly-title" className="mb-6 text-lg">Sales today by hour</h2>
          <BarChart title="Sales today by hour" data={d.hourly} labelEvery={3} />
        </section>
        <section className="card p-5" aria-labelledby="week-title">
          <h2 id="week-title" className="mb-6 text-lg">Last 7 days</h2>
          <BarChart title="Sales in the last 7 days" data={d.daily} />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-lg">Record a sale</h2>
          <RecordSaleForm products={options} />
        </section>

        <section className="card p-5" aria-labelledby="restock-title">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="restock-title" className="text-lg">Restock forecast</h2>
            <Link href="/dashboard/products" className="text-sm font-semibold text-brand-700 hover:underline">
              Update stock
            </Link>
          </div>
          {d.restock.length === 0 ? (
            <p className="text-sm text-stone-600">
              {products.length ? "Nothing is running low at this week's pace." : "No products yet."}
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {d.restock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <Link href={`/dashboard/products/${p.id}`} className="block truncate hover:text-brand-700">
                      {p.name}
                    </Link>
                    <p className="text-xs text-muted">
                      {p.quantity} {p.unit} left
                      {p.daysLeft !== null && p.quantity > 0 && ` · about ${Math.max(1, Math.round(p.daysLeft))} day${Math.round(p.daysLeft) <= 1 ? "" : "s"} at this week's pace`}
                    </p>
                  </div>
                  <StockBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="top-title">
          <h2 id="top-title" className="mb-3 text-lg">Top sellers today</h2>
          {d.topSellers.length === 0 ? (
            <p className="text-sm text-stone-600">No sales yet today.</p>
          ) : (
            <ol className="space-y-2 text-sm">
              {d.topSellers.map((t, i) => (
                <li key={t.name} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 font-display text-xs font-black text-brand-700">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 sm:flex sm:justify-between sm:gap-3">
                    <span className="block truncate">{t.name}</span>
                    <span className="block shrink-0 text-stone-600">
                      {t.quantity} sold · {formatPeso(t.total)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg">Today&apos;s sales</h2>
            <Link href="/dashboard/sales" className="text-sm font-semibold text-brand-700 hover:underline">
              See all
            </Link>
          </div>
          {todays.length === 0 ? (
            <p className="text-sm text-stone-600">No sales recorded yet today.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {todays.slice(0, 5).map((s) => (
                <li key={s.id} className="py-2 sm:flex sm:justify-between sm:gap-3">
                  <span className="block truncate">
                    {s.quantity} × {s.product_name}
                  </span>
                  <span className="block shrink-0 text-stone-600">
                    {formatPeso(Number(s.total))} · {formatTime(s.sold_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/dashboard/reports?date=${days[6]}`} className="btn-secondary mt-4 w-full">
            <Icon name="report" size={18} className="text-brand-700" />
            Daily Sales Report
          </Link>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-16 w-64 animate-pulse rounded-xl bg-stone-100" />
          <div className="card h-28 animate-pulse" />
          <div className="card h-72 animate-pulse" />
        </div>
      }
    >
      <Overview />
    </Suspense>
  );
}
