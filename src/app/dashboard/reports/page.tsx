import type { Metadata } from "next";
import { Suspense } from "react";
import { requireOwnerStore } from "@/lib/auth";
import { formatPeso } from "@/lib/format";
import type { AiSummary, ReportTotals } from "@/lib/reports";
import { createClient } from "@/lib/supabase/server";
import { formatDateLong, formatTime, isValidDate, manilaDate } from "@/lib/time";
import { GenerateReportForm } from "./generate-form";

export const metadata: Metadata = { title: "Daily Sales Reports" };

type SavedReport = { id: string; report_date: string; totals: ReportTotals; ai_summary: AiSummary; generated_at: string };

async function Reports({ searchParams }: { searchParams: PageProps<"/dashboard/reports">["searchParams"] }) {
  const { store } = await requireOwnerStore();
  const sp = await searchParams;
  const today = manilaDate();
  const date = typeof sp.date === "string" && isValidDate(sp.date) ? sp.date : today;
  const supabase = await createClient();
  const { data } = await supabase
    .from("daily_reports")
    .select("id, report_date, totals, ai_summary, generated_at")
    .eq("store_id", store.id)
    .order("report_date", { ascending: false })
    .limit(60);
  const reports = (data ?? []) as SavedReport[];
  const latest = reports[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <section className="card h-fit p-5">
        <h2 className="font-semibold">Generate a report</h2>
        <p className="mt-1 mb-4 text-sm text-stone-600">
          Totals are computed from your recorded sales. The AI only writes the summary and restock tips.
        </p>
        <GenerateReportForm defaultDate={date} today={today} />
      </section>

      <section className="space-y-4">
        {latest && (
          <article className="card p-5">
            <p className="text-xs font-semibold text-brand-700 uppercase">Latest report</p>
            <h2 className="font-semibold">{formatDateLong(latest.report_date)}</h2>
            <p className="mt-2 text-sm text-stone-700">{latest.ai_summary.summary}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-xl bg-stone-50 p-2"><p className="text-xs text-stone-500">Sales</p><p className="font-semibold">{formatPeso(latest.totals.totalSales)}</p></div>
              <div className="rounded-xl bg-stone-50 p-2"><p className="text-xs text-stone-500">Transactions</p><p className="font-semibold">{latest.totals.transactions}</p></div>
              <div className="rounded-xl bg-stone-50 p-2"><p className="text-xs text-stone-500">Items</p><p className="font-semibold">{latest.totals.itemsSold}</p></div>
            </div>
            <a href={`/api/reports/${latest.id}/pdf`} className="btn-primary mt-4 w-full" target="_blank" rel="noreferrer">Download PDF</a>
          </article>
        )}

        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Past reports</h2>
          {reports.length === 0 ? (
            <p className="text-sm text-stone-600">No reports yet. Generate your first one.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {reports.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-semibold">{r.report_date}</p>
                    <p className="text-xs text-stone-500">
                      {formatPeso(r.totals.totalSales)} · {r.totals.transactions} sales · made {formatTime(r.generated_at)}
                    </p>
                  </div>
                  <a href={`/api/reports/${r.id}/pdf`} className="btn-ghost px-3 py-1.5" target="_blank" rel="noreferrer">PDF ↓</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default function ReportsPage({ searchParams }: PageProps<"/dashboard/reports">) {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Daily Sales Reports</h1>
      <Suspense fallback={<div className="card h-72 animate-pulse" />}>
        <Reports searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
