import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OpenBadge } from "@/components/badges";
import { ContactLinks } from "@/components/contact-links";
import { Icon } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { StoreAvatar } from "@/components/store-avatar";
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
      <section className="card p-5">
        <div className="flex items-center gap-3">
          <StoreAvatar name={store.name} size="lg" />
          <div className="min-w-0">
            <h1 className="text-2xl leading-tight">{store.name}</h1>
            <p className="text-sm text-muted">{store.category}</p>
          </div>
        </div>
        <div className="mt-3">
          <OpenBadge open={status.open} label={status.label} />
        </div>
        {store.description && <p className="mt-3 text-stone-700">{store.description}</p>}

        {/* Pilo invites the customer into the chat */}
        <div className="mt-5 flex items-center gap-3 rounded-[20px] bg-brand-50 p-3 pr-4">
          <Pilo variant="head" size={44} idle className="shrink-0" />
          <p className="min-w-0 flex-1 text-sm text-brand-900">
            Ask me if it&apos;s in stock. I&apos;ll check {store.name}&apos;s live inventory.
          </p>
        </div>
        <Link href={`/stores/${store.id}/chat`} className="btn-primary mt-3 w-full text-base sm:w-auto">
          <Icon name="chat" size={18} />
          Ask Pilo
        </Link>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-base">Location</h2>
          <p className="mt-1 text-stone-700">{address || "Address not listed"}</p>
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Open in Google Maps →
            </a>
          )}
          <h2 className="mt-5 text-base">Contact the store</h2>
          <div className="mt-2">
            <ContactLinks contact={store} />
          </div>
        </section>
        <section className="card p-5">
          <h2 className="text-base">Store hours</h2>
          <dl className="mt-2 divide-y divide-line text-sm">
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
      <Link href="/stores" className="glass spring inline-flex h-10 items-center gap-1 rounded-full pr-4 pl-3 text-sm font-semibold">
        <Icon name="back" size={16} strokeWidth={2.2} />
        All stores
      </Link>
      <div className="mt-4">
        <Suspense fallback={<div className="card h-64 animate-pulse" />}>
          <StoreDetails params={params} />
        </Suspense>
      </div>
    </div>
  );
}
