import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireOwnerStore } from "@/lib/auth";
import { StoreForm } from "../store-form";

export const metadata: Metadata = { title: "Store profile" };

async function EditStore() {
  const { store } = await requireOwnerStore();
  return (
    <>
      <Link href={`/stores/${store.id}`} className="btn-ghost -ml-2 mb-4 px-2 py-1.5">
        View my public store page →
      </Link>
      <StoreForm store={store} />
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
