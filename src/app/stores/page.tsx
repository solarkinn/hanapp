import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { categoryLook } from "@/components/store-photo";
import { STORE_CATEGORIES } from "@/lib/constants";
import { openStatus } from "@/lib/hours";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "@/lib/types";
import { BuyAgain } from "./buy-again";
import { StoreList } from "./store-list";

export const metadata: Metadata = { title: "Find stores" };

type Search = PageProps<"/stores">["searchParams"];
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

function storesHref(params: { q: string; category: string; city: string }) {
  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return search.size ? `/stores?${search}` : "/stores";
}

async function Filters({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const current = { q: str(sp.q), category: str(sp.category), city: str(sp.city) };
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("city");
  const cities = [...new Set((data ?? []).map((r) => r.city as string).filter(Boolean))].sort();
  return (
    // Keyed so the fields follow the URL when a category link changes it.
    <div key={JSON.stringify(current)}>
      <form className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_13rem_auto]" role="search">
        <input
          className="input col-span-2 sm:col-span-1"
          name="q"
          type="search"
          defaultValue={current.q}
          placeholder="Store name or category, e.g. hardware"
          aria-label="Search stores"
        />
        <select className="input" name="city" defaultValue={current.city} aria-label="City">
          <option value="">All locations</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {current.category && <input type="hidden" name="category" value={current.category} />}
        <button className="btn-primary">Search</button>
      </form>
      <nav aria-label="Store categories" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-3">
        {["", ...STORE_CATEGORIES].map((c) => {
          const on = current.category === c;
          const look = categoryLook(c);
          return (
            <Link
              key={c}
              href={storesHref({ ...current, category: c })}
              scroll={false}
              aria-current={on ? "true" : undefined}
              className={`spring flex w-24 shrink-0 flex-col items-center gap-1.5 rounded-[20px] px-1 py-2 text-center text-xs leading-tight font-semibold ${on ? "bg-white text-brand-800 shadow-lift" : "text-stone-700"}`}
            >
              <span className={`grid size-12 place-items-center rounded-2xl ${c ? look.tint : "bg-brand-700 text-white"}`}>
                <Icon name={c ? look.icon : "search"} size={22} />
              </span>
              {c || "All stores"}
            </Link>
          );
        })}
      </nav>
      {!current.q && !current.category && !current.city && <BuyAgain />}
    </div>
  );
}

async function Results({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = str(sp.q).replace(/[,()%*\\]/g, " ").trim().slice(0, 60);
  const category = str(sp.category);
  const city = str(sp.city);

  const supabase = await createClient();
  let query = supabase
    .from("stores")
    .select("id, name, category, description, address, city, latitude, longitude, hours, photo_path, payment_wallet")
    .order("name")
    .limit(100);
  if (q) query = query.or(`name.ilike.%${q}%,category.ilike.%${q}%,description.ilike.%${q}%`);
  if (category) query = query.eq("category", category);
  if (city) query = query.eq("city", city);
  const { data, error } = await query;
  if (error) return <p className="text-red-700">Could not load stores: {error.message}</p>;

  const now = new Date();
  const stores = ((data ?? []) as Store[]).map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    description: s.description,
    address: [s.address, s.city].filter(Boolean).join(", "),
    latitude: s.latitude,
    longitude: s.longitude,
    status: openStatus(s.hours, now),
    photo_path: s.photo_path,
    wallet: s.payment_wallet || null,
  }));
  return <StoreList stores={stores} />;
}

export default function StoresPage({ searchParams }: PageProps<"/stores">) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Ano&apos;ng hanap mo?</h1>
          <p className="mt-1 text-stone-600">Pick a store, check what&apos;s in stock, and reserve it before you go.</p>
        </div>
        <Pilo size={88} idle className="-mb-2 shrink-0" />
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-[26px] bg-white" />}>
        <Filters searchParams={searchParams} />
      </Suspense>
      <div className="mt-6">
        <Suspense fallback={<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card h-64 animate-pulse" />)}</div>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
