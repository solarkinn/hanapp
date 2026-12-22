import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OpenBadge } from "@/components/badges";
import { ContactLinks } from "@/components/contact-links";
import { Icon } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { FavoriteButton } from "@/components/favorite-button";
import { StorePhoto } from "@/components/store-photo";
import { DAYS } from "@/lib/constants";
import { formatHHMM, openStatus } from "@/lib/hours";
import { WALLET_LABEL, type Receipt } from "@/lib/order-types";
import { stockStatus } from "@/lib/stock";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { getStore } from "./data";
import { ProductBrowser } from "./product-browser";

export async function generateMetadata({ params }: PageProps<"/stores/[id]">): Promise<Metadata> {
  const store = await getStore((await params).id).catch(() => null);
  return { title: store?.name ?? "Store" };
}

/** Turn a past order into a basket, limited to what the store still has. */
function basketFrom(receipt: Receipt | null, storeId: string, products: Product[]) {
  const basket: Record<string, number> = {};
  const notes: string[] = [];
  if (receipt?.store.id !== storeId) return { basket, notes };
  for (const item of receipt.items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || product.quantity <= 0) {
      notes.push(`${item.name} ${product ? "is out of stock" : "is no longer sold here"}.`);
      continue;
    }
    basket[product.id] = Math.min(item.quantity, product.quantity);
    if (product.quantity < item.quantity) notes.push(`Only ${product.quantity} left of ${product.name}.`);
    if (Number(product.price) !== Number(item.unitPrice)) notes.push(`The price of ${product.name} has changed since your last order.`);
  }
  return { basket, notes };
}

async function Shelf({ params, searchParams }: Pick<PageProps<"/stores/[id]">, "params" | "searchParams">) {
  const [store, sp] = await Promise.all([params.then((p) => getStore(p.id)), searchParams]);
  const again = typeof sp.again === "string" && /^[0-9a-f-]{36}$/i.test(sp.again) ? sp.again : null;
  const supabase = await createClient();
  const [{ data, error }, { data: receipt }] = await Promise.all([
    supabase.from("products").select("*").eq("store_id", store.id).order("name").limit(1000),
    again ? supabase.rpc("get_order", { p_order_id: again }) : Promise.resolve({ data: null }),
  ]);
  if (error) return <p className="text-red-700">Products couldn&apos;t load. Refresh to try again.</p>;
  const products = (data ?? []) as Product[];
  if (!products.length) return <p className="card p-6 text-center text-stone-600">This store hasn&apos;t listed its products yet.</p>;
  const { basket, notes } = basketFrom(receipt as Receipt | null, store.id, products);
  return (
    <ProductBrowser
      key={again ?? "new"}
      store={{ id: store.id, name: store.name, wallet: store.payment_wallet || null }}
      initialBasket={basket}
      notes={notes}
      products={products
        .map((p) => ({
          id: p.id,
          name: p.name,
          aliases: p.aliases,
          category: p.category,
          unit: p.unit,
          price: Number(p.price),
          quantity: p.quantity,
          status: stockStatus(p.quantity, p.low_stock_threshold),
        }))
        .sort((a, b) => Number(b.quantity > 0) - Number(a.quantity > 0))}
    />
  );
}

async function StoreDetails({ params, searchParams }: Pick<PageProps<"/stores/[id]">, "params" | "searchParams">) {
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
      <section className="card overflow-hidden">
        <div className="relative aspect-[16/10] w-full sm:aspect-[21/9]">
          <StorePhoto store={store} eager />
          <FavoriteButton storeId={store.id} storeName={store.name} className="absolute top-4 right-4" />
        </div>
        <div className="p-5">
        <h1 className="text-3xl leading-tight">{store.name}</h1>
        <p className="text-sm text-muted">{store.category}{address && ` · ${address}`}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <OpenBadge open={status.open} label={status.label} />
          <span className="pill bg-well text-stone-700">
            <Icon name="wallet" size={13} />
            {store.payment_wallet ? `Cash or ${store.payment_wallet === "qrph" ? "QR Ph" : WALLET_LABEL[store.payment_wallet]}` : "Cash only"}
          </span>
        </div>
        {store.description && <p className="mt-3 text-stone-700">{store.description}</p>}

        {/* Pilo invites the customer into the chat */}
        <div className="mt-5 flex items-center gap-3 rounded-[20px] bg-brand-50 p-3 pr-4">
          <Pilo variant="head" size={44} idle className="shrink-0" />
          <p className="min-w-0 flex-1 text-sm text-brand-900">
            Ask me if it&apos;s in stock. I&apos;ll check {store.name}&apos;s live inventory.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/stores/${store.id}/chat`} className="btn-primary flex-1 text-base sm:flex-none">
            <Icon name="chat" size={18} />
            Ask Pilo
          </Link>
          {mapsUrl && (
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn-secondary flex-1 text-base sm:flex-none">
              <Icon name="pin" size={18} className="text-brand-700" />
              Directions
            </a>
          )}
        </div>
        </div>
      </section>

      <section id="products" className="mt-8 scroll-mt-20" aria-labelledby="products-title">
        <h2 id="products-title" className="mb-3 text-xl">What&apos;s in store</h2>
        <Suspense fallback={<div className="card h-64 animate-pulse" />}>
          <Shelf params={params} searchParams={searchParams} />
        </Suspense>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-base">Location</h2>
          <p className="mt-1 text-stone-700">{address || "Address not listed"}</p>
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

export default function StorePage({ params, searchParams }: PageProps<"/stores/[id]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/stores" className="glass spring inline-flex h-10 items-center gap-1 rounded-full pr-4 pl-3 text-sm font-semibold">
        <Icon name="back" size={16} strokeWidth={2.2} />
        All stores
      </Link>
      <div className="mt-4">
        <Suspense fallback={<div className="card h-64 animate-pulse" />}>
          <StoreDetails params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
