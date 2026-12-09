// Remembers, on this device only, the orders a guest placed and the name/phone they used,
// so they can find their receipts again and skip retyping. Nothing here is sent anywhere
// except back to this app's own order actions.

const ORDERS_KEY = "hanapp:orders";
const CUSTOMER_KEY = "hanapp:customer";

export type SavedCustomer = { name: string; phone: string };

export function savedOrderIds(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function rememberOrder(id: string) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify([id, ...savedOrderIds().filter((x) => x !== id)].slice(0, 30)));
  } catch {
    // Storage may be full or disabled; the receipt link still works.
  }
}

export function savedCustomer(): SavedCustomer | null {
  try {
    const c = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "null");
    return c && typeof c.name === "string" && typeof c.phone === "string" ? c : null;
  } catch {
    return null;
  }
}

export function rememberCustomer(c: SavedCustomer) {
  try {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(c));
  } catch {
    // Not critical.
  }
}
