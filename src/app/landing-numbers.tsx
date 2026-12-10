import { createClient } from "@/lib/supabase/server";

/**
 * Real counts from the database, never invented figures. Renders nothing when the
 * database is unreachable or empty, so the landing page never shows made-up numbers.
 */
export async function LandingNumbers() {
  let stores = 0;
  let products = 0;
  let cities = 0;
  try {
    const supabase = await createClient();
    const [s, p, c] = await Promise.all([
      supabase.from("stores").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("stores").select("city"),
    ]);
    stores = s.count ?? 0;
    products = p.count ?? 0;
    cities = new Set((c.data ?? []).map((r) => (r.city as string)?.trim()).filter(Boolean)).size;
  } catch {
    return null;
  }
  if (!stores) return null;

  const items = [
    { value: stores, label: stores === 1 ? "store you can ask" : "stores you can ask" },
    { value: products, label: products === 1 ? "product on their shelves" : "products on their shelves" },
    { value: cities, label: cities === 1 ? "city" : "cities" },
  ];
  return (
    <section aria-labelledby="numbers" className="mx-auto mt-20 max-w-5xl px-4 sm:mt-28">
      <h2 id="numbers" className="text-3xl sm:text-4xl">On Hanapp right now</h2>
      <dl className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        {items.map((i) => (
          // column-reverse keeps <dt> before <dd> in the markup; justify-end pins the number to the top so
          // all three line up even when a label wraps to two lines.
          <div key={i.label} className="card flex flex-col-reverse justify-end gap-1 p-4 sm:p-6">
            <dt className="text-sm text-stone-600 sm:text-base">{i.label}</dt>
            <dd className="font-display text-3xl font-black text-brand-700 sm:text-6xl">{i.value.toLocaleString("en-PH")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
