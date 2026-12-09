import { renderReportPdf } from "@/lib/report-pdf";
import type { AiSummary, ReportTotals } from "@/lib/reports";
import { createClient } from "@/lib/supabase/server";

// Re-renders a saved report snapshot as a PDF. RLS limits this to the store owner.
export async function GET(_request: Request, ctx: RouteContext<"/api/reports/[id]/pdf">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Please log in", { status: 401 });

  const { data } = await supabase
    .from("daily_reports")
    .select("report_date, totals, ai_summary, generated_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) return new Response("Report not found", { status: 404 });

  const totals = data.totals as ReportTotals;
  const pdf = await renderReportPdf(totals, data.ai_summary as AiSummary, data.generated_at);
  const filename = `hanapp-daily-sales-${totals.storeName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${data.report_date}.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${filename}"`,
      "cache-control": "private, no-store",
    },
  });
}
