import "server-only";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { AiSummary, ReportTotals } from "./reports";
import { formatDateLong, formatTime, manilaDate } from "./time";

// Built-in PDF fonts have no ₱ glyph, so the PDF writes "PHP".
const money = (n: number) =>
  `PHP ${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const clean = (s: string) => s.replace(/₱\s?/g, "PHP ").replace(/[^\x20-\x7E -ÿ\n–—•’‘“”]/g, "");

const TEAL = "#0f766e";
const s = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica", color: "#1f2937" },
  brand: { fontSize: 9, color: TEAL, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  title: { fontSize: 20, fontFamily: "Helvetica-Bold", marginTop: 4 },
  sub: { color: "#6b7280", marginTop: 2 },
  kpis: { flexDirection: "row", gap: 8, marginTop: 16 },
  kpi: { flex: 1, borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 6, padding: 10 },
  kpiLabel: { fontSize: 8, color: "#6b7280", textTransform: "uppercase" },
  kpiValue: { fontSize: 15, fontFamily: "Helvetica-Bold", marginTop: 3 },
  h2: { fontSize: 12, fontFamily: "Helvetica-Bold", color: TEAL, marginTop: 18, marginBottom: 6 },
  summary: { backgroundColor: "#f0fdfa", padding: 10, borderRadius: 6, lineHeight: 1.5 },
  bullet: { marginTop: 3, lineHeight: 1.4 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#f3f4f6", paddingVertical: 4 },
  th: { flexDirection: "row", backgroundColor: TEAL, color: "white", paddingVertical: 5, fontFamily: "Helvetica-Bold" },
  c1: { flex: 3, paddingHorizontal: 5 },
  c2: { flex: 1, paddingHorizontal: 5, textAlign: "right" },
  c3: { flex: 1.4, paddingHorizontal: 5, textAlign: "right" },
  muted: { color: "#6b7280" },
  footer: { position: "absolute", bottom: 20, left: 36, right: 36, fontSize: 8, color: "#9ca3af", flexDirection: "row", justifyContent: "space-between" },
});

function Table({
  head,
  rows,
  empty,
}: {
  head: [string, string, string];
  rows: [string, string, string][];
  empty: string;
}) {
  if (!rows.length) return <Text style={s.muted}>{empty}</Text>;
  return (
    <View>
      <View style={s.th} fixed>
        <Text style={s.c1}>{head[0]}</Text>
        <Text style={s.c2}>{head[1]}</Text>
        <Text style={s.c3}>{head[2]}</Text>
      </View>
      {rows.map((r, i) => (
        <View style={s.tr} key={i} wrap={false}>
          <Text style={s.c1}>{clean(r[0])}</Text>
          <Text style={s.c2}>{r[1]}</Text>
          <Text style={s.c3}>{r[2]}</Text>
        </View>
      ))}
    </View>
  );
}

function ReportDocument({ t, ai, generatedAt }: { t: ReportTotals; ai: AiSummary; generatedAt: string }) {
  return (
    <Document title={`Daily Sales Report - ${t.storeName} - ${t.date}`} author="Hanapp">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>HANAPP · DAILY SALES REPORT</Text>
        <Text style={s.title}>{clean(t.storeName)}</Text>
        <Text style={s.sub}>
          {formatDateLong(t.date)}
          {t.storeAddress ? ` · ${clean(t.storeAddress)}` : ""}
        </Text>

        <View style={s.kpis}>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Total sales</Text>
            <Text style={s.kpiValue}>{money(t.totalSales)}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Transactions</Text>
            <Text style={s.kpiValue}>{t.transactions}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Items sold</Text>
            <Text style={s.kpiValue}>{t.itemsSold}</Text>
          </View>
        </View>

        <Text style={s.h2}>Summary</Text>
        <View style={s.summary}>
          <Text>{clean(ai.summary)}</Text>
          {ai.highlights.map((h, i) => (
            <Text key={i} style={s.bullet}>
              • {clean(h)}
            </Text>
          ))}
        </View>

        <Text style={s.h2}>Top-selling items</Text>
        <Table
          head={["Product", "Qty sold", "Sales"]}
          rows={t.topSellers.map((p) => [p.name, `${p.quantity} ${p.unit}`, money(p.revenue)])}
          empty="No sales recorded."
        />

        <Text style={s.h2}>Items sold per product</Text>
        <Table
          head={["Product", "Qty sold", "Sales"]}
          rows={t.perProduct.map((p) => [p.name, `${p.quantity} ${p.unit}`, money(p.revenue)])}
          empty="No sales recorded."
        />

        <Text style={s.h2}>Low-stock and out-of-stock items</Text>
        <Table
          head={["Product", "Stock", "Status"]}
          rows={[
            ...t.outOfStock.map((p): [string, string, string] => [p.name, `0 ${p.unit}`, "Out of stock"]),
            ...t.lowStock.map((p): [string, string, string] => [p.name, `${p.quantity} ${p.unit}`, "Few left"]),
          ]}
          empty="All products are well stocked."
        />

        <Text style={s.h2}>Restock suggestions</Text>
        {ai.restockSuggestions.length ? (
          ai.restockSuggestions.map((r, i) => (
            <Text key={i} style={s.bullet}>
              • {clean(r.product)}: {clean(r.suggestion)}
            </Text>
          ))
        ) : (
          <Text style={s.muted}>No restocking needed.</Text>
        )}

        <Text style={s.h2} break={t.stock.length > 12}>
          End-of-day stock levels
        </Text>
        <Table
          head={["Product", "Stock", "Status"]}
          rows={t.stock.map((p) => [p.name, `${p.quantity} ${p.unit}`, p.statusLabel])}
          empty="No products."
        />

        <View style={s.footer} fixed>
          <Text>
            Generated by Hanapp on {formatDateLong(manilaDate(new Date(generatedAt)))} {formatTime(generatedAt)}. All figures
            come from recorded sales; {ai.source === "ai" ? "summary written by AI." : "summary auto-generated."}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export function renderReportPdf(t: ReportTotals, ai: AiSummary, generatedAt: string): Promise<Buffer> {
  return renderToBuffer(<ReportDocument t={t} ai={ai} generatedAt={generatedAt} />);
}
