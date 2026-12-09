import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOwnerStore } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct({ searchParams }: { searchParams: PageProps<"/dashboard/products/new">["searchParams"] }) {
  const { store } = await requireOwnerStore();
  const { first } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("category").eq("store_id", store.id);
  const categories = [...new Set((data ?? []).map((r) => r.category as string).filter(Boolean))].sort();
  return (
    <>
      {first && (
        <div className="mb-4 rounded-xl bg-brand-50 p-4 text-sm text-brand-900">
          <p className="font-semibold">Step 2 of 2: add your products</p>
          <p>Add each item, or <Link href="/dashboard/products/import" className="font-semibold underline">import a CSV or Excel file</Link>.</p>
        </div>
      )}
      <ProductForm categories={categories} />
    </>
  );
}

export default function NewProductPage({ searchParams }: PageProps<"/dashboard/products/new">) {
  return (
    <div className="mx-auto max-w-xl">
      <Link href="/dashboard/products" className="text-sm text-stone-600 hover:text-brand-700">← Products</Link>
      <h1 className="mt-2 mb-4 text-2xl font-bold">Add product</h1>
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <NewProduct searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
