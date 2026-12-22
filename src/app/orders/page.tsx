import type { Metadata } from "next";
import { MyOrders } from "./my-orders";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl">My orders</h1>
      <p className="mt-1 text-stone-600">Your reserved items, payments and past receipts.</p>
      <div className="mt-6">
        <MyOrders />
      </div>
    </div>
  );
}
