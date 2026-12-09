"use client";

import Link from "next/link";
import Papa from "papaparse";
import { useState, useTransition } from "react";
import { formatPeso } from "@/lib/format";
import { importProducts } from "../../actions";

type Row = {
  name: string;
  price: number;
  quantity: number;
  unit: string;
  category: string;
  aliases: string[];
  low_stock_threshold: number;
};

const TEMPLATE =
  "name,price,quantity,unit,category,aliases,low_stock_threshold\n" +
  'PVC Pipe 2" (10 ft),185,24,pc,Plumbing,tubo; 2 inch pipe,5\n' +
  "Yellow Pad (80 leaves),45,60,pad,Paper,yellow paper; pad paper,10\n";

// Accept common header spellings (English and Filipino).
const HEADERS: Record<keyof Row, string[]> = {
  name: ["name", "product", "product name", "item", "pangalan"],
  price: ["price", "presyo", "unit price", "srp"],
  quantity: ["quantity", "qty", "stock", "stocks", "on hand", "dami"],
  unit: ["unit", "uom"],
  category: ["category", "kategorya", "type"],
  aliases: ["aliases", "alias", "other names", "nicknames", "tags"],
  low_stock_threshold: ["low_stock_threshold", "low stock", "low stock threshold", "reorder level", "threshold"],
};

function toRows(table: unknown[][]): { rows: Row[]; errors: string[] } {
  const [head, ...body] = table;
  if (!head) return { rows: [], errors: ["The file is empty."] };
  const norm = head.map((h) => String(h ?? "").trim().toLowerCase().replace(/_/g, " "));
  const col = (k: keyof Row) => norm.findIndex((h) => HEADERS[k].some((alias) => alias.replace(/_/g, " ") === h));
  const idx = Object.fromEntries((Object.keys(HEADERS) as (keyof Row)[]).map((k) => [k, col(k)])) as Record<keyof Row, number>;
  if (idx.name < 0 || idx.price < 0 || idx.quantity < 0) {
    return { rows: [], errors: ["The first row must have headers including name, price, and quantity."] };
  }

  const rows: Row[] = [];
  const errors: string[] = [];
  body.forEach((r, i) => {
    const cell = (k: keyof Row) => (idx[k] >= 0 ? r[idx[k]] : undefined);
    const name = String(cell("name") ?? "").trim();
    if (!name && r.every((c) => c == null || String(c).trim() === "")) return;
    const price = Number(String(cell("price") ?? "").replace(/[₱,\s]|php/gi, ""));
    const quantity = Number(String(cell("quantity") ?? "").replace(/[,\s]/g, ""));
    const threshold = cell("low_stock_threshold");
    const line = i + 2;
    if (!name) return errors.push(`Row ${line}: missing name`);
    if (!Number.isFinite(price) || price < 0) return errors.push(`Row ${line} (${name}): invalid price`);
    if (!Number.isInteger(quantity) || quantity < 0) return errors.push(`Row ${line} (${name}): quantity must be a whole number`);
    rows.push({
      name: name.slice(0, 120),
      price: Math.round(price * 100) / 100,
      quantity,
      unit: String(cell("unit") ?? "").trim().slice(0, 20) || "pc",
      category: String(cell("category") ?? "").trim().slice(0, 60),
      aliases: String(cell("aliases") ?? "")
        .split(/[;|,]/)
        .map((a) => a.trim())
        .filter(Boolean)
        .slice(0, 20),
      low_stock_threshold: threshold == null || String(threshold).trim() === "" ? 5 : Math.max(0, Math.floor(Number(threshold)) || 0),
    });
  });
  return { rows, errors };
}

export function Importer() {
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState("");
  const [pending, start] = useTransition();

  async function onFile(file: File) {
    setResult("");
    let table: unknown[][];
    if (/\.xlsx$/i.test(file.name)) {
      const { readSheet } = await import("read-excel-file/browser");
      table = (await readSheet(file)) as unknown[][];
    } else {
      table = Papa.parse<string[]>(await file.text(), { skipEmptyLines: true }).data;
    }
    const parsed = toRows(table);
    setRows(parsed.rows);
    setErrors(parsed.errors);
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <label className="label" htmlFor="file">Choose file</label>
        <input
          id="file"
          type="file"
          accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-800"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        <p className="hint">
          Columns: name, price, quantity (required), and unit, category, aliases (separated by ;), low_stock_threshold.{" "}
          <a
            className="font-semibold text-brand-700 underline"
            download="hanapp-products-template.csv"
            href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`}
          >
            Download template
          </a>
        </p>
      </div>

      {errors.length > 0 && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">{errors.length} row(s) skipped:</p>
          <ul className="mt-1 list-disc pl-5">{errors.slice(0, 10).map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {rows.length > 0 && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-stone-100 p-4">
            <p className="font-semibold">{rows.length} product(s) ready</p>
            <button
              className="btn-primary"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const res = await importProducts(rows);
                  if (res.error) setResult(`Import failed: ${res.error}`);
                  else {
                    setResult(`Done: ${res.added} added, ${res.updated} updated.`);
                    setRows([]);
                  }
                })
              }
            >
              {pending ? "Importing…" : "Import products"}
            </button>
          </div>
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-stone-50 text-left text-stone-600">
                <tr><th className="p-2">Name</th><th className="p-2 text-right">Price</th><th className="p-2 text-right">Qty</th><th className="p-2">Unit</th><th className="p-2">Category</th></tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="p-2">{r.name}</td>
                    <td className="p-2 text-right">{formatPeso(r.price)}</td>
                    <td className="p-2 text-right">{r.quantity}</td>
                    <td className="p-2">{r.unit}</td>
                    <td className="p-2">{r.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result && (
        <p role="status" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
          {result} <Link href="/dashboard/products" className="font-semibold underline">View products</Link>
        </p>
      )}
    </div>
  );
}
