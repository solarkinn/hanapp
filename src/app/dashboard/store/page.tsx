import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOwnerStore } from "@/lib/auth";
import { ImageUpload } from "../image-upload";
import { PaymentSettings } from "../payment-settings";
import { StoreForm } from "../store-form";

export const metadata: Metadata = { title: "Store profile" };

async function EditStore() {
  const { store } = await requireOwnerStore();
  return (
    <>
      <Link href={`/stores/${store.id}`} className="btn-ghost -ml-2 mb-4 px-2 py-1.5">
        View my public store page →
      </Link>
      <div className="space-y-6">
        <section className="card p-5" aria-labelledby="photo-title">
          <h2 id="photo-title" className="font-semibold">Store photo</h2>
          <p className="mt-1 mb-4 text-sm text-stone-600">
            Take it from across the street with your sign showing, so customers recognize the place when they arrive.
          </p>
          <ImageUpload kind="photo" storeId={store.id} path={store.photo_path} />
        </section>
        <PaymentSettings store={store} />
        <StoreForm store={store} />
      </div>
    </>
  );
}

export default function StorePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">Store profile</h1>
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <EditStore />
      </Suspense>
    </div>
  );
}
