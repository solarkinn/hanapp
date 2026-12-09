import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { requireOwnerStore } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { deleteProduct } from "../../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ params }: { params: PageProps<"/dashboard/products/[id]">["params"] }) {
  const { store } = await requireOwnerStore();
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: product }, { data: cats }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).eq("store_id", store.id).maybeSingle(),
    supabase.from("products").select("category").eq("store_id", store.id),
  ]);
  if (!product) notFound();
  const categories = [...new Set((cats ?? []).map((r) => r.category as string).filter(Boolean))].sort();
  return (
    <>
      <ProductForm product={product as Product} categories={categories} />
      <form action={deleteProduct} className="mt-6 flex justify-end">
        <input type="hidden" name="id" value={product.id} />
        <ConfirmButton className="btn-danger" message={`Delete “${product.name}”? This can't be undone.`}>Delete product</ConfirmButton>
      </form>
    </>
  );
}

export default function EditProductPage({ params }: PageProps<"/dashboard/products/[id]">) {
  return (
    <div className="mx-auto max-w-xl">
      <Link href="/dashboard/products" className="text-sm text-stone-600 hover:text-brand-700">← Products</Link>
      <h1 className="mt-2 mb-4 text-2xl font-bold">Edit product</h1>
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}
