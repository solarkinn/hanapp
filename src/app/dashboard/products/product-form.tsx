"use client";

import { useEffect, useRef } from "react";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import type { Product } from "@/lib/types";
import { saveProduct } from "../actions";

const UNITS = ["pc", "pack", "box", "bottle", "can", "sachet", "kg", "g", "liter", "meter", "ft", "roll", "set", "pair", "ream", "dozen"];

export function ProductForm({ product, categories }: { product?: Product; categories: string[] }) {
  const { state, pending, onSubmit } = useFormAction(saveProduct);
  const formRef = useRef<HTMLFormElement>(null);

  // After "Save & add another", clear the form for the next product.
  useEffect(() => {
    if (state?.message && !product) {
      formRef.current?.reset();
      formRef.current?.querySelector<HTMLInputElement>("#name")?.focus();
    }
  }, [state, product]);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="card space-y-4 p-5">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div>
        <label className="label" htmlFor="name">Product name</label>
        <input className="input" id="name" name="name" required maxLength={120} defaultValue={product?.name} placeholder='e.g. PVC Pipe 2" (10 ft)' />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="price">Price (₱)</label>
          <input className="input" id="price" name="price" type="number" min={0} step="0.01" inputMode="decimal" required defaultValue={product?.price} />
        </div>
        <div>
          <label className="label" htmlFor="unit">Unit</label>
          <input className="input" id="unit" name="unit" list="units" required defaultValue={product?.unit ?? "pc"} />
          <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
        </div>
        <div>
          <label className="label" htmlFor="quantity">Stock on hand</label>
          <input className="input" id="quantity" name="quantity" type="number" min={0} step={1} inputMode="numeric" required defaultValue={product?.quantity ?? 0} />
        </div>
        <div>
          <label className="label" htmlFor="low_stock_threshold">Low-stock alert at</label>
          <input className="input" id="low_stock_threshold" name="low_stock_threshold" type="number" min={0} step={1} inputMode="numeric" defaultValue={product?.low_stock_threshold ?? 5} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="category">Product category <span className="font-normal text-stone-500">(optional)</span></label>
        <input className="input" id="category" name="category" list="categories" maxLength={60} defaultValue={product?.category} placeholder="e.g. Plumbing" />
        <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        <p className="hint">Used to suggest similar items when something is out of stock.</p>
      </div>
      <div>
        <label className="label" htmlFor="aliases">Other names customers use <span className="font-normal text-stone-500">(optional)</span></label>
        <input className="input" id="aliases" name="aliases" defaultValue={product?.aliases.join(", ")} placeholder="e.g. tubo, 2 inch pipe, pvc" />
        <p className="hint">Separate with commas. Nicknames, Filipino names, brand names.</p>
      </div>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton pending={pending} name="intent" value="save">{product ? "Save changes" : "Save"}</SubmitButton>
        {!product && (
          <SubmitButton pending={pending} className="btn-secondary" name="intent" value="save_add">
            Save &amp; add another
          </SubmitButton>
        )}
      </div>
    </form>
  );
}
