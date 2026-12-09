import type { Metadata } from "next";
import { Suspense } from "react";
import { STORE_CATEGORIES } from "@/lib/constants";
import { openStatus } from "@/lib/hours";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "@/lib/types";
import { StoreList } from "./store-list";

export const metadata: Metadata = { title: "Find stores" };

type Search = PageProps<"/stores">["searchParams"];
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

async function Filters({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("city");
  const cities = [...new Set((data ?? []).map((r) => r.city as string).filter(Boolean))].sort();
  return (
    <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]" role="search">
      <input
        className="input"
        name="q"
        defaultValue={str(sp.q)}
        placeholder="Store name or category, e.g. hardware"
        aria-label="Search stores"
      />
      <select className="input sm:w-52" name="category" defaultValue={str(sp.category)} aria-label="Category">
        <option value="">All categories</option>
        {STORE_CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select className="input sm:w-44" name="city" defaultValue={str(sp.city)} aria-label="City">
        <option value="">All locations</option>
        {cities.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <button className="btn-primary">Search</button>
    </form>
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
    .select("id, name, category, description, address, city, latitude, longitude, hours")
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
  }));
  return <StoreList stores={stores} />;
}

export default function StoresPage({ searchParams }: PageProps<"/stores">) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Find a store</h1>
      <p className="mt-1 mb-5 text-stone-600">Pick a store, then ask if they have what you need.</p>
      <Suspense fallback={<div className="input h-11 animate-pulse" />}>
        <Filters searchParams={searchParams} />
      </Suspense>
      <div className="mt-6">
        <Suspense fallback={<div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="card h-32 animate-pulse" />)}</div>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
