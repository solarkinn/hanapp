import type { Metadata } from "next";
import { MyOrders } from "./my-orders";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl">My orders</h1>
      <p className="mt-1 text-stone-600">Items you reserved through Pilo. Pay in cash at the store when you pick up.</p>
      <div className="mt-6">
        <MyOrders />
      </div>
    </div>
  );
}
