import Link from "next/link";

const STEPS = [
  { title: "Find the store", body: "Search by name, category, or what's near you." },
  { title: "Ask in your own words", body: "\"May 2-inch PVC pipe kayo?\" English, Filipino, or Taglish." },
  { title: "Get a real answer", body: "Stock and price straight from the store's live inventory, in seconds." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <section className="py-14 sm:py-20">
        <p className="text-sm font-semibold tracking-wide text-brand-700 uppercase">Hanap + app</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold text-ink sm:text-5xl">
          Know if it&apos;s in stock <span className="text-brand-700">before you go.</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-stone-600">
          Ask any partner store &ldquo;May stock ba kayo?&rdquo; and get an accurate answer in seconds. No more
          wasted trips, no more waiting for replies.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/stores"
            className="card group flex flex-col gap-2 p-6 transition hover:border-brand-600 hover:shadow-md"
          >
            <span className="text-sm font-semibold text-brand-700">I&apos;m a customer</span>
            <span className="font-display text-xl font-semibold">Find a store and ask</span>
            <span className="text-stone-600">Browse and chat as a guest. No account needed.</span>
            <span className="mt-2 text-sm font-semibold text-brand-700 group-hover:underline">Search stores →</span>
          </Link>
          <Link
            href="/signup?role=owner"
            className="card group flex flex-col gap-2 bg-brand-900 p-6 text-white transition hover:shadow-md"
          >
            <span className="text-sm font-semibold text-brand-200">I own a business</span>
            <span className="font-display text-xl font-semibold">Let Hanapp answer &ldquo;available pa po?&rdquo;</span>
            <span className="text-brand-100">
              Keep stock updated from your phone and get a Daily Sales Report PDF at closing.
            </span>
            <span className="mt-2 text-sm font-semibold text-brand-200 group-hover:underline">Set up my store →</span>
          </Link>
        </div>
      </section>

      <section className="grid gap-6 border-t border-stone-200 py-12 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title}>
            <span className="font-display text-sm font-semibold text-brand-700">0{i + 1}</span>
            <h2 className="mt-1 text-lg font-semibold">{s.title}</h2>
            <p className="mt-1 text-stone-600">{s.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
