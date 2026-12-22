"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/form-message";
import { requireOwner, requireOwnerStore } from "@/lib/auth";
import { DAYS, STORE_CATEGORIES } from "@/lib/constants";
import { computeReport, summarizeReport } from "@/lib/reports";
import { createClient } from "@/lib/supabase/server";
import { isValidDate, manilaDate } from "@/lib/time";
import { MEDIA_BUCKET } from "@/lib/media";
import { normalizePhone } from "@/lib/order-types";
import type { StoreHours } from "@/lib/types";

const refreshDashboard = () => revalidatePath("/dashboard", "layout");

// ---------------------------------------------------------------------------
// Chat orders (reserved stock, paid at the store)
// ---------------------------------------------------------------------------
const OrderId = z.uuid();

/** The customer paid at the counter and took the items: the order becomes sales. */
export async function completeOrder(orderId: string): Promise<{ error?: string }> {
  await requireOwnerStore();
  if (!OrderId.safeParse(orderId).success) return { error: "Order not found" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("complete_order", { p_order_id: orderId });
  if (error) return { error: error.message };
  refreshDashboard();
  return {};
}

/** Cancel a customer's order and put the items back on the shelf. */
export async function cancelOrderAsOwner(orderId: string): Promise<{ error?: string }> {
  await requireOwnerStore();
  if (!OrderId.safeParse(orderId).success) return { error: "Order not found" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_order", { p_order_id: orderId });
  if (error) return { error: error.message };
  refreshDashboard();
  return {};
}

/** The owner looked in their own wallet: did the customer's payment arrive? */
export async function reviewPayment(orderId: string, received: boolean): Promise<{ error?: string }> {
  await requireOwnerStore();
  if (!OrderId.safeParse(orderId).success) return { error: "Order not found" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_payment", { p_order_id: orderId, p_received: received === true });
  if (error) return { error: error.message };
  refreshDashboard();
  return {};
}

/** The owner sent a cancelled order's payment back. */
export async function markRefunded(orderId: string): Promise<{ error?: string }> {
  await requireOwnerStore();
  if (!OrderId.safeParse(orderId).success) return { error: "Order not found" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_refunded", { p_order_id: orderId });
  if (error) return { error: error.message };
  refreshDashboard();
  return {};
}

const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Invalid input";

// ---------------------------------------------------------------------------
// Store profile
// ---------------------------------------------------------------------------
const optionalNumber = z.preprocess(
  (v) => (v === "" || v == null ? null : Number(v)),
  z.number().finite().nullable(),
);

const StoreSchema = z.object({
  name: z.string().trim().min(2, "Store name is too short").max(80),
  category: z.enum(STORE_CATEGORIES, { error: "Pick a business category" }),
  description: z.string().trim().max(300).default(""),
  address: z.string().trim().min(3, "Enter the street address").max(200),
  city: z.string().trim().min(2, "Enter the city or municipality").max(80),
  latitude: optionalNumber.refine((v) => v == null || (v >= -90 && v <= 90), "Latitude must be between -90 and 90"),
  longitude: optionalNumber.refine((v) => v == null || (v >= -180 && v <= 180), "Longitude must be between -180 and 180"),
  contact_phone: z.string().trim().max(30).default(""),
  contact_email: z.union([z.literal(""), z.email("Enter a valid email")]).default(""),
  contact_link: z.union([z.literal(""), z.url("Enter a full link starting with https://")]).default(""),
});

function readHours(formData: FormData): StoreHours | string {
  const hours: StoreHours = {};
  for (const d of DAYS) {
    if (formData.get(`closed_${d.key}`) === "on") {
      hours[d.key] = null;
      continue;
    }
    const open = String(formData.get(`open_${d.key}`) ?? "");
    const close = String(formData.get(`close_${d.key}`) ?? "");
    if (!/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close)) {
      return `Set opening and closing time for ${d.label}, or mark it closed`;
    }
    hours[d.key] = { open, close };
  }
  return hours;
}

export async function saveStore(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireOwner();
  const parsed = StoreSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const hours = readHours(formData);
  if (typeof hours === "string") return { error: hours };

  const supabase = await createClient();
  const { data: existing } = await supabase.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
  const row = { ...parsed.data, hours, owner_id: user.id };
  const { error } = existing
    ? await supabase.from("stores").update(row).eq("id", existing.id)
    : await supabase.from("stores").insert(row);
  if (error) return { error: error.message };

  refreshDashboard();
  if (!existing) redirect("/dashboard/products/new?first=1");
  return { message: "Store profile saved." };
}

/** Point the store at an image the browser just uploaded (or none), then delete the old file. */
export async function setStoreImage(kind: "photo" | "qr", path: string | null): Promise<FormState> {
  const { store } = await requireOwnerStore();
  const isPhoto = kind === "photo";
  if (path !== null && !(path.startsWith(`${store.id}/`) && /^[^/]+\/(photo|qr)-[0-9a-f-]{36}\.jpg$/.test(path))) {
    return { error: "Invalid image" };
  }
  if (!isPhoto && !path && store.payment_wallet && !store.payment_account_number) {
    return { error: "Add an account number or switch to cash only before removing the QR code." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("stores")
    .update(isPhoto ? { photo_path: path ?? "" } : { payment_qr_path: path ?? "" })
    .eq("id", store.id);
  if (error) return { error: error.message };

  const old = isPhoto ? store.photo_path : store.payment_qr_path;
  if (old && old !== path) await supabase.storage.from(MEDIA_BUCKET).remove([old]);
  refreshDashboard();
  const noun = isPhoto ? "Store photo" : "QR code";
  return { message: path ? `${noun} saved.` : `${noun} removed.` };
}

const PaymentSchema = z.object({
  payment_wallet: z.enum(["", "gcash", "maya", "qrph"]),
  payment_account_name: z.string().trim().max(80).default(""),
  payment_account_number: z.string().trim().max(30).default(""),
});

export async function savePaymentSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireOwnerStore();
  const parsed = PaymentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const { payment_wallet: wallet, payment_account_name: name } = parsed.data;
  let number = parsed.data.payment_account_number;

  const supabase = await createClient();
  if (!wallet) {
    // Keep the account details so the owner can switch back on later.
    const { error } = await supabase.from("stores").update({ payment_wallet: "" }).eq("id", store.id);
    if (error) return { error: error.message };
    refreshDashboard();
    return { message: "Saved. Customers pay cash at the store." };
  }

  if (!name) return { error: "Enter the account name" };
  if (number && wallet !== "qrph") {
    const mobile = normalizePhone(number);
    if (!mobile) return { error: "Enter a valid mobile number, e.g. 0917 123 4567" };
    number = mobile;
  }
  if (!number && !store.payment_qr_path) return { error: "Enter the account number, or upload your QR code below first" };
  const { error } = await supabase
    .from("stores")
    .update({ payment_wallet: wallet, payment_account_name: name, payment_account_number: number })
    .eq("id", store.id);
  if (error) return { error: error.message };
  refreshDashboard();
  return { message: "Saved. Customers can now pay you before pickup." };
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
const ProductSchema = z.object({
  name: z.string().trim().min(1, "Enter the product name").max(120),
  category: z.string().trim().max(60).default(""),
  unit: z.string().trim().min(1, "Enter a unit, e.g. pc, pack, kg").max(20),
  price: z.coerce.number({ error: "Enter a price" }).min(0, "Price can't be negative").max(10_000_000),
  quantity: z.coerce.number().int("Quantity must be a whole number").min(0, "Quantity can't be negative").max(10_000_000),
  low_stock_threshold: z.coerce.number().int().min(0).max(1_000_000).default(5),
  aliases: z
    .string()
    .default("")
    .transform((s) =>
      [...new Set(s.split(",").map((a) => a.trim()).filter(Boolean))].slice(0, 20).map((a) => a.slice(0, 60)),
    ),
});

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireOwnerStore();
  const parsed = ProductSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };
  const id = String(formData.get("id") ?? "");

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("products").update(parsed.data).eq("id", id).eq("store_id", store.id)
    : await supabase.from("products").insert({ ...parsed.data, store_id: store.id });
  if (error) return { error: error.message };

  refreshDashboard();
  if (formData.get("intent") === "save_add") {
    return { message: `Saved “${parsed.data.name}”. Add the next product.` };
  }
  redirect("/dashboard/products");
}

export async function deleteProduct(formData: FormData) {
  const { store } = await requireOwnerStore();
  const supabase = await createClient();
  await supabase.from("products").delete().eq("id", String(formData.get("id"))).eq("store_id", store.id);
  refreshDashboard();
  redirect("/dashboard/products");
}

/** Quick stock change from the product list: +n / -n, or set an exact number. */
export async function updateStock(productId: string, change: { delta: number } | { set: number }) {
  const { store } = await requireOwnerStore();
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("quantity")
    .eq("id", productId)
    .eq("store_id", store.id)
    .maybeSingle();
  if (!product) return { error: "Product not found" };

  const next = "set" in change ? change.set : product.quantity + change.delta;
  if (!Number.isInteger(next) || next < 0) return { error: "Stock can't go below 0" };
  const { error } = await supabase.from("products").update({ quantity: next }).eq("id", productId);
  if (error) return { error: error.message };
  refreshDashboard();
  return { quantity: next };
}

const ImportRow = z.object({
  name: z.string().trim().min(1).max(120),
  price: z.number().min(0),
  quantity: z.number().int().min(0),
  unit: z.string().trim().max(20).default("pc"),
  category: z.string().trim().max(60).default(""),
  aliases: z.array(z.string().trim().max(60)).max(20).default([]),
  low_stock_threshold: z.number().int().min(0).default(5),
});

/** Bulk import: updates products with the same name, adds the rest. */
export async function importProducts(rows: unknown): Promise<{ error?: string; added?: number; updated?: number }> {
  const { store } = await requireOwnerStore();
  const parsed = z.array(ImportRow).min(1).max(1000).safeParse(rows);
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data: existing } = await supabase.from("products").select("id, name").eq("store_id", store.id);
  const byName = new Map((existing ?? []).map((p) => [p.name.toLowerCase(), p.id as string]));

  const inserts = [];
  let updated = 0;
  for (const row of parsed.data) {
    const data = { ...row, unit: row.unit || "pc" };
    const id = byName.get(row.name.toLowerCase());
    if (id) {
      const { error } = await supabase.from("products").update(data).eq("id", id);
      if (error) return { error: `${row.name}: ${error.message}` };
      updated++;
    } else {
      inserts.push({ ...data, store_id: store.id });
      byName.set(row.name.toLowerCase(), "pending");
    }
  }
  if (inserts.length) {
    const { error } = await supabase.from("products").insert(inserts);
    if (error) return { error: error.message };
  }
  refreshDashboard();
  return { added: inserts.length, updated };
}

// ---------------------------------------------------------------------------
// Sales
// ---------------------------------------------------------------------------
const SaleSchema = z.object({
  product_id: z.uuid("Pick a product"),
  quantity: z.coerce.number().int("Whole numbers only").min(1, "Quantity must be at least 1").max(100_000),
  unit_price: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().min(0).optional()),
});

export async function recordSale(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireOwnerStore();
  const parsed = SaleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_sale", {
    p_product_id: parsed.data.product_id,
    p_quantity: parsed.data.quantity,
    p_unit_price: parsed.data.unit_price ?? null,
  });
  if (error) return { error: error.message };

  refreshDashboard();
  const sale = data as { product_name: string; quantity: number; total: number };
  return { message: `Recorded ${sale.quantity} × ${sale.product_name} (₱${Number(sale.total).toFixed(2)}).` };
}

export async function voidSale(formData: FormData) {
  await requireOwnerStore();
  const supabase = await createClient();
  const { error } = await supabase.rpc("void_sale", { p_sale_id: String(formData.get("id")) });
  if (error) throw new Error(error.message);
  refreshDashboard();
}

// ---------------------------------------------------------------------------
// Daily Sales Report
// ---------------------------------------------------------------------------
export async function generateReport(_prev: FormState, formData: FormData): Promise<FormState> {
  const { store } = await requireOwnerStore();
  const date = String(formData.get("date") ?? "");
  if (!isValidDate(date)) return { error: "Pick a valid date" };
  if (date > manilaDate()) return { error: "You can't generate a report for a future date" };

  const supabase = await createClient();
  const totals = await computeReport(supabase, store, date);
  const aiSummary = await summarizeReport(totals);
  const { data, error } = await supabase
    .from("daily_reports")
    .upsert(
      { store_id: store.id, report_date: date, totals, ai_summary: aiSummary, generated_at: new Date().toISOString() },
      { onConflict: "store_id,report_date" },
    )
    .select("id")
    .single();
  if (error) return { error: error.message };

  refreshDashboard();
  return { message: `Report for ${date} is ready.`, reportId: data.id };
}
