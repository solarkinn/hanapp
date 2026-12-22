import type { Wallet } from "./order-types";

export type Role = "customer" | "owner" | "staff";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type DayHours = { open: string; close: string } | null;
export type StoreHours = Partial<Record<DayKey, DayHours>>;

export type Store = {
  id: string;
  owner_id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  hours: StoreHours;
  contact_phone: string;
  contact_email: string;
  contact_link: string;
  photo_path: string;
  /** Empty when the store only takes cash. */
  payment_wallet: Wallet | "";
  payment_account_name: string;
  payment_account_number: string;
  payment_qr_path: string;
  created_at: string;
};

export type Product = {
  id: string;
  store_id: string;
  name: string;
  aliases: string[];
  category: string;
  unit: string;
  price: number;
  quantity: number;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
};

export type Sale = {
  id: string;
  store_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  sold_at: string;
};
