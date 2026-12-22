import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOwnerStore } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { ProductList } from "./product-list";

export const metadata: Metadata = { title: "Products" };

async function Products() {
  const { store } = await requireOwnerStore();
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("store_id", store.id).order("name");
  const products = (data ?? []) as Product[];
  if (!products.length) {
    return (
      <div className="card p-8 text-center">
        <p className="font-semibold">No products yet</p>
        <p className="mt-1 text-stone-600">Add your products so customers can ask about them.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/dashboard/products/new" className="btn-primary">Add a product</Link>
          <Link href="/dashboard/products/import" className="btn-secondary">Import CSV / Excel</Link>
        </div>
      </div>
    );
  }
  return <ProductList products={products} />;
}

export default function ProductsPage() {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <Link href="/dashboard/products/import" className="btn-secondary">Import</Link>
          <Link href="/dashboard/products/new" className="btn-primary">+ Add product</Link>
        </div>
      </div>
      <Suspense fallback={<div className="card h-64 animate-pulse" />}>
        <Products />
      </Suspense>
    </div>
  );
}
