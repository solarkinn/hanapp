// TEMPORARY: verification only, delete after check.
import { renderReportPdf } from "@/lib/report-pdf";
import { templateSummary, type ReportTotals } from "@/lib/reports";

export async function GET() {
  const t: ReportTotals = {
    storeName: "Mang Ben Hardware", storeAddress: "45 Kalayaan Ave., Quezon City", date: "2026-12-09",
    totalSales: 2775.5, transactions: 9, itemsSold: 16,
    perProduct: [{ name: 'PVC Pipe 2" (10 ft)', unit: "pc", quantity: 6, revenue: 1110 }, { name: "Teflon Tape", unit: "roll", quantity: 10, revenue: 1665.5 }],
    topSellers: [{ name: "Teflon Tape", unit: "roll", quantity: 10, revenue: 1665.5 }],
    stock: Array.from({ length: 20 }, (_, i) => ({ name: `Product ${i}`, unit: "pc", quantity: i, threshold: 5, status: i === 0 ? "out_of_stock" as const : i <= 5 ? "few_left" as const : "in_stock" as const, statusLabel: "x" })),
    lowStock: [{ name: "Teflon Tape", unit: "roll", quantity: 3, threshold: 10 }],
    outOfStock: [{ name: 'PVC Pipe 1/2" (10 ft)', unit: "pc" }],
  };
  const ai = templateSummary(t);
  const started = Date.now();
  const pdf = await renderReportPdf(t, { ...ai, summary: ai.summary + " Benta ₱2,775.50 — ayos!" }, new Date().toISOString());
  return new Response(new Uint8Array(pdf), { headers: { "content-type": "application/pdf", "x-ms": String(Date.now() - started) } });
}
