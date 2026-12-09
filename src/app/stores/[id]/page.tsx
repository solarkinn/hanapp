import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OpenBadge } from "@/components/badges";
import { ContactLinks } from "@/components/contact-links";
import { DAYS } from "@/lib/constants";
import { formatHHMM, openStatus } from "@/lib/hours";
import { getStore } from "./data";

export async function generateMetadata({ params }: PageProps<"/stores/[id]">): Promise<Metadata> {
  const store = await getStore((await params).id).catch(() => null);
  return { title: store?.name ?? "Store" };
}

async function StoreDetails({ params }: { params: PageProps<"/stores/[id]">["params"] }) {
  const store = await getStore((await params).id);
  const status = openStatus(store.hours);
  const address = [store.address, store.city].filter(Boolean).join(", ");
  const mapsUrl =
    store.latitude != null && store.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${store.latitude},${store.longitude}`
      : address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
        : null;

  return (
    <>
      <p className="text-sm font-semibold text-brand-700">{store.category}</p>
      <h1 className="mt-1 text-3xl font-bold">{store.name}</h1>
      <div className="mt-3">
        <OpenBadge open={status.open} label={status.label} />
      </div>
      {store.description && <p className="mt-4 text-stone-700">{store.description}</p>}

      <Link href={`/stores/${store.id}/chat`} className="btn-primary mt-6 w-full py-3.5 text-base sm:w-auto">
        💬 Chat: ask if it&apos;s in stock
      </Link>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Location</h2>
          <p className="mt-1 text-stone-700">{address || "Address not listed"}</p>
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Open in Google Maps →
            </a>
          )}
          <h2 className="mt-5 font-semibold">Contact the store</h2>
          <div className="mt-2">
            <ContactLinks contact={store} />
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold">Store hours</h2>
          <dl className="mt-2 divide-y divide-stone-100 text-sm">
            {DAYS.map((d) => {
              const h = store.hours[d.key];
              return (
                <div key={d.key} className="flex justify-between py-1.5">
                  <dt className="text-stone-600">{d.label}</dt>
                  <dd className={h ? "" : "text-stone-400"}>{h ? `${formatHHMM(h.open)} – ${formatHHMM(h.close)}` : "Closed"}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>
    </>
  );
}

export default function StorePage({ params }: PageProps<"/stores/[id]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/stores" className="text-sm text-stone-600 hover:text-brand-700">← All stores</Link>
      <div className="mt-4">
        <Suspense fallback={<div className="card h-64 animate-pulse" />}>
          <StoreDetails params={params} />
        </Suspense>
      </div>
    </div>
  );
}
