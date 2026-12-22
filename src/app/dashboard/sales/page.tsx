import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { requireOwnerStore } from "@/lib/auth";
import { formatPeso } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { formatDateLong, formatTime, isValidDate, manilaDate } from "@/lib/time";
import { voidSale } from "../actions";
import { saleOptions, salesOn } from "../queries";
import { RecordSaleForm } from "../record-sale-form";

export const metadata: Metadata = { title: "Sales" };

async function Sales({ searchParams }: { searchParams: PageProps<"/dashboard/sales">["searchParams"] }) {
  const { store } = await requireOwnerStore();
  const sp = await searchParams;
  const today = manilaDate();
  const date = typeof sp.date === "string" && isValidDate(sp.date) ? sp.date : today;
  const supabase = await createClient();
  const [sales, { options }] = await Promise.all([salesOn(supabase, store.id, date), saleOptions(supabase, store.id)]);
  const total = sales.reduce((s, x) => s + Number(x.total), 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <section className="card h-fit p-5">
        <h2 className="mb-3 font-semibold">Record a sale</h2>
        <RecordSaleForm products={options} />
      </section>
      <section className="card p-5">
        <form className="mb-4 flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1">
            <label className="label" htmlFor="date">Date</label>
            <input id="date" name="date" type="date" className="input" defaultValue={date} max={today} />
          </div>
          <button className="btn-secondary">Show</button>
        </form>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="font-semibold">{formatDateLong(date)}</h2>
          <p className="text-sm text-stone-600">{sales.length} sale(s) · <span className="font-semibold text-ink">{formatPeso(total)}</span></p>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-stone-600">No sales recorded on this day.</p>
        ) : (
          <ul className="divide-y divide-stone-100 text-sm">
            {sales.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate">{s.quantity} × {s.product_name}</p>
                  <p className="text-xs text-stone-500">{formatTime(s.sold_at)} · {formatPeso(Number(s.unit_price))} each</p>
                </div>
                <span className="font-semibold">{formatPeso(Number(s.total))}</span>
                <form action={voidSale}>
                  <input type="hidden" name="id" value={s.id} />
                  <ConfirmButton className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-red-50 hover:text-red-700" message="Undo this sale and put the items back in stock?">
                    Undo
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function SalesPage({ searchParams }: PageProps<"/dashboard/sales">) {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Sales</h1>
      <Suspense fallback={<div className="card h-72 animate-pulse" />}>
        <Sales searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
