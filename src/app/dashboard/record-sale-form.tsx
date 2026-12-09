"use client";

import { useRef, useState } from "react";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { formatPeso } from "@/lib/format";
import { recordSale } from "./actions";

export type SaleOption = { id: string; name: string; price: number; unit: string; quantity: number };

export function RecordSaleForm({ products }: { products: SaleOption[] }) {
  const { state, pending, onSubmit } = useFormAction(recordSale);
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [customPrice, setCustomPrice] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const product = products.find((p) => p.id === productId);

  // After a sale is recorded, reset quantity and price (adjusting state during render, not in an effect).
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state?.message) {
      setQty(1);
      setCustomPrice(false);
    }
  }

  if (!products.length) return <p className="text-sm text-stone-600">Add products first to record sales.</p>;

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="label" htmlFor="product_id">Product</label>
        <select id="product_id" name="product_id" className="input" required value={productId} onChange={(e) => setProductId(e.target.value)}>
          <option value="" disabled>Choose what was sold</option>
          {products.map((p) => (
            <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
              {p.name} · {formatPeso(p.price)} · {p.quantity <= 0 ? "out of stock" : `${p.quantity} ${p.unit} left`}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-3">
        <div>
          <span className="label">Quantity</span>
          <div className="flex items-center gap-1">
            <button type="button" className="btn-secondary size-11 p-0 text-lg" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less">−</button>
            <input name="quantity" type="number" min={1} max={product?.quantity} inputMode="numeric" className="input h-11 w-20 text-center" value={qty} onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value)) || 1))} aria-label="Quantity" />
            <button type="button" className="btn-secondary size-11 p-0 text-lg" onClick={() => setQty((q) => q + 1)} aria-label="More">+</button>
          </div>
        </div>
        <div className="ml-auto text-right">
          <span className="block text-xs text-stone-500">Total</span>
          <span className="font-display text-xl font-semibold">{product && !customPrice ? formatPeso(product.price * qty) : "—"}</span>
        </div>
      </div>
      {customPrice ? (
        <div>
          <label className="label" htmlFor="unit_price">Price per unit (₱)</label>
          <input id="unit_price" name="unit_price" type="number" min={0} step="0.01" inputMode="decimal" className="input" defaultValue={product?.price} />
        </div>
      ) : (
        <button type="button" className="text-xs font-semibold text-brand-700 hover:underline" onClick={() => setCustomPrice(true)}>
          Sold at a different price?
        </button>
      )}
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-primary w-full py-3" pendingText="Recording…">Record sale</SubmitButton>
    </form>
  );
}
