import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { ReceiptView } from "@/components/receipt";
import type { Receipt } from "@/lib/order-types";
import { createClient } from "@/lib/supabase/server";
import { ReceiptActions } from "./receipt-actions";

export const metadata: Metadata = { title: "Receipt" };

async function ReceiptLoader({ params }: { params: PageProps<"/orders/[id]">["params"] }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_order", { p_order_id: id });
  const receipt = data as Receipt | null;
  if (!receipt) notFound();
  return (
    <>
      <ReceiptView receipt={receipt} />
      <ReceiptActions receipt={receipt} />
    </>
  );
}

export default function ReceiptPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link href="/orders" className="glass spring inline-flex h-10 items-center gap-1 rounded-full pr-4 pl-3 text-sm font-semibold print:hidden">
        <Icon name="back" size={16} strokeWidth={2.2} />
        My orders
      </Link>
      <div className="mt-5">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <ReceiptLoader params={params} />
        </Suspense>
      </div>
    </div>
  );
}
