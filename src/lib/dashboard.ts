// The owner's automated dashboard: everything is computed from sales, products and orders
// on each refresh. Pure functions, no I/O, so the numbers are easy to check.
import { formatPeso } from "./format";
import type { PaymentStatus } from "./order-types";
import { stockStatus } from "./stock";
import { manilaDate } from "./time";

type SaleRow = { product_id: string | null; product_name: string; quantity: number; total: number; sold_at: string };
type ProductRow = { id: string; name: string; unit: string; quantity: number; low_stock_threshold: number };
export type PendingOrder = {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  total: number;
  created_at: string;
  expires_at: string;
  payment_status: PaymentStatus;
  payment_ref: string | null;
  order_items: { product_name: string; quantity: number; unit: string }[];
};

export type Insight = { tone: "action" | "good" | "info"; text: string };

const HOUR_MS = 3_600_000;
const manilaHour = (iso: string | Date) => new Date(new Date(iso).getTime() + 8 * HOUR_MS).getUTCHours();
const manilaMinuteOfDay = (d: Date) => {
  const m = new Date(d.getTime() + 8 * HOUR_MS);
  return m.getUTCHours() * 60 + m.getUTCMinutes();
};

export function hourLabel(h: number): string {
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12} ${suffix}`;
}

/** The last 7 Manila calendar days, oldest first, ending today. */
export function lastSevenDays(now: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => manilaDate(new Date(now.getTime() - (6 - i) * 24 * HOUR_MS)));
}

export function buildDashboard(input: {
  now: Date;
  sales: SaleRow[]; // the last 7 days, today included
  products: ProductRow[];
  pending: PendingOrder[];
}) {
  const { now, sales, products, pending } = input;
  const days = lastSevenDays(now);
  const today = days[6];
  const yesterday = days[5];
  const dayOf = (s: SaleRow) => manilaDate(new Date(s.sold_at));

  const todays = sales.filter((s) => dayOf(s) === today);
  const nowMinute = manilaMinuteOfDay(now);
  const yesterdaySoFar = sales
    .filter((s) => dayOf(s) === yesterday && manilaMinuteOfDay(new Date(s.sold_at)) <= nowMinute)
    .reduce((t, s) => t + Number(s.total), 0);

  const totalToday = todays.reduce((t, s) => t + Number(s.total), 0);
  const kpis = {
    salesToday: totalToday,
    transactions: todays.length,
    itemsSold: todays.reduce((n, s) => n + s.quantity, 0),
    /** Percent change vs yesterday up to the same time of day; null when yesterday had nothing yet. */
    vsYesterday: yesterdaySoFar > 0 ? Math.round(((totalToday - yesterdaySoFar) / yesterdaySoFar) * 100) : null,
    pendingCount: pending.length,
    /** Cash still to collect: orders already paid by wallet don't count. */
    pendingValue: pending.filter((o) => o.payment_status !== "confirmed").reduce((t, o) => t + Number(o.total), 0),
  };

  // Today by hour: store-ish hours, widened to include any sale and the current hour.
  const currentHour = manilaHour(now);
  const saleHours = todays.map((s) => manilaHour(s.sold_at));
  const from = Math.min(6, currentHour, ...saleHours);
  const to = Math.max(21, currentHour, ...saleHours);
  const hourly = Array.from({ length: to - from + 1 }, (_, i) => {
    const h = from + i;
    return {
      label: hourLabel(h),
      value: todays.filter((s) => manilaHour(s.sold_at) === h).reduce((t, s) => t + Number(s.total), 0),
      current: h === currentHour,
    };
  });

  const daily = days.map((d) => ({
    label: d === today ? "Today" : new Date(`${d}T12:00:00+08:00`).toLocaleDateString("en-PH", { weekday: "short", timeZone: "Asia/Manila" }),
    value: sales.filter((s) => dayOf(s) === d).reduce((t, s) => t + Number(s.total), 0),
    current: d === today,
  }));

  // Top sellers today by units.
  const byProduct = new Map<string, { name: string; quantity: number; total: number }>();
  for (const s of todays) {
    const key = s.product_id ?? s.product_name;
    const row = byProduct.get(key) ?? { name: s.product_name, quantity: 0, total: 0 };
    row.quantity += s.quantity;
    row.total += Number(s.total);
    byProduct.set(key, row);
  }
  const topSellers = [...byProduct.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  // Restock forecast from this week's pace (7 days of units sold).
  const weekUnits = new Map<string, number>();
  for (const s of sales) if (s.product_id) weekUnits.set(s.product_id, (weekUnits.get(s.product_id) ?? 0) + s.quantity);
  const restock = products
    .map((p) => {
      const perDay = (weekUnits.get(p.id) ?? 0) / 7;
      const daysLeft = perDay > 0 ? p.quantity / perDay : null;
      return { ...p, perDay, daysLeft, status: stockStatus(p.quantity, p.low_stock_threshold) };
    })
    .filter((p) => p.status !== "in_stock" || (p.daysLeft !== null && p.daysLeft < 4))
    .sort((a, b) => (a.daysLeft ?? (a.quantity === 0 ? -1 : 99)) - (b.daysLeft ?? (b.quantity === 0 ? -1 : 99)))
    .slice(0, 6);

  // Busiest hour over the week (needs enough sales to mean something).
  const hourCounts = new Map<number, number>();
  for (const s of sales) hourCounts.set(manilaHour(s.sold_at), (hourCounts.get(manilaHour(s.sold_at)) ?? 0) + 1);
  const busiest = sales.length >= 10 ? [...hourCounts.entries()].sort((a, b) => b[1] - a[1])[0] : undefined;

  // Pilo's insights, most urgent first.
  const insights: Insight[] = [];
  const toCheck = pending.filter((o) => o.payment_status === "submitted");
  if (toCheck.length) {
    insights.push({
      tone: "action",
      text: `${toCheck.length === 1 ? `${toCheck[0].customer_name} says they paid` : `${toCheck.length} customers say they paid`}. Check your wallet, then confirm the payment.`,
    });
  }
  if (pending.length) {
    insights.push({
      tone: "action",
      text: `${pending.length} order${pending.length === 1 ? " is" : "s are"} waiting for pickup (${formatPeso(kpis.pendingValue)} to collect). Set the items aside for ${pending.length === 1 ? "the customer" : "your customers"}.`,
    });
    const soon = pending.find((o) => !["submitted", "confirmed"].includes(o.payment_status) && new Date(o.expires_at).getTime() - now.getTime() < 2 * HOUR_MS);
    if (soon) insights.push({ tone: "action", text: `Order ${soon.code} expires within 2 hours. Text ${soon.customer_name} a reminder.` });
  }
  for (const p of restock.slice(0, 2)) {
    if (p.quantity === 0 && (weekUnits.get(p.id) ?? 0) > 0) {
      insights.push({ tone: "action", text: `${p.name} is out of stock, and ${weekUnits.get(p.id)} ${p.unit} sold this week. Restock it.` });
    } else if (p.daysLeft !== null && p.quantity > 0) {
      const d = Math.max(1, Math.round(p.daysLeft));
      insights.push({ tone: "action", text: `${p.name} will run out in about ${d} day${d === 1 ? "" : "s"} at this week's pace.` });
    }
  }
  if (kpis.vsYesterday !== null && kpis.vsYesterday >= 10) {
    insights.push({ tone: "good", text: `Sales are ${kpis.vsYesterday}% ahead of yesterday at this time.` });
  } else if (kpis.vsYesterday !== null && kpis.vsYesterday <= -10) {
    insights.push({ tone: "info", text: `Sales are ${-kpis.vsYesterday}% behind yesterday at this time.` });
  } else if (!todays.length && currentHour >= 10) {
    insights.push({ tone: "info", text: "No sales recorded yet today. Record each sale so stock stays accurate." });
  }
  if (topSellers[0]) {
    const t = topSellers[0];
    insights.push({ tone: "good", text: `Top seller today: ${t.name} (${t.quantity} sold).` });
  }
  if (busiest) {
    insights.push({ tone: "info", text: `Your busiest hour this week is ${hourLabel(busiest[0])} to ${hourLabel((busiest[0] + 1) % 24)}.` });
  }
  if (!insights.length) insights.push({ tone: "good", text: "Everything looks good. Stock is healthy and no orders are waiting." });

  return { kpis, hourly, daily, topSellers, restock, insights: insights.slice(0, 5) };
}
