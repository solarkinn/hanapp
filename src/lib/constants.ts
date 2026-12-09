import type { DayKey } from "./types";

export const STORE_CATEGORIES = [
  "Hardware & Construction",
  "School & Office Supplies",
  "Sari-sari & Convenience",
  "Phone & Gadget Accessories",
  "Pharmacy & Health",
  "Grocery & Food",
  "Bakery & Snacks",
  "Clothing & Footwear",
  "Pet Supplies",
  "Other",
] as const;

export const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: "mon", label: "Monday", short: "Mon" },
  { key: "tue", label: "Tuesday", short: "Tue" },
  { key: "wed", label: "Wednesday", short: "Wed" },
  { key: "thu", label: "Thursday", short: "Thu" },
  { key: "fri", label: "Friday", short: "Fri" },
  { key: "sat", label: "Saturday", short: "Sat" },
  { key: "sun", label: "Sunday", short: "Sun" },
];

/** Stock older than this gets a "please confirm with the store" note. */
export const STALE_STOCK_MS = 24 * 60 * 60 * 1000;
