import type { Metadata } from "next";
import Link from "next/link";
import { Importer } from "./importer";

export const metadata: Metadata = { title: "Import products" };

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard/products" className="text-sm text-stone-600 hover:text-brand-700">← Products</Link>
      <h1 className="mt-2 text-2xl font-bold">Import products</h1>
      <p className="mt-1 mb-5 text-stone-600">
        Upload a CSV or Excel (.xlsx) file. Products with the same name are updated; new ones are added.
      </p>
      <Importer />
    </div>
  );
}
