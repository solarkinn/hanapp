import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StoreForm } from "../store-form";

export const metadata: Metadata = { title: "Set up your store" };

async function Setup() {
  const user = await requireOwner();
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
  if (data) redirect("/dashboard");
  return <StoreForm />;
}

export default function SetupPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold text-brand-700">Step 1 of 2</p>
      <h1 className="text-2xl font-bold">Set up your store</h1>
      <p className="mt-1 mb-6 text-stone-600">Customers will see this when they look for your store. Next, you&apos;ll add products.</p>
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Setup />
      </Suspense>
    </div>
  );
}
