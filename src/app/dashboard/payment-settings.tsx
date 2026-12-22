"use client";

import { useState } from "react";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { WALLET_LABEL, type Wallet } from "@/lib/order-types";
import type { Store } from "@/lib/types";
import { savePaymentSettings } from "./actions";
import { ImageUpload } from "./image-upload";

export function PaymentSettings({ store }: { store: Store }) {
  const { state, pending, onSubmit } = useFormAction(savePaymentSettings);
  const [wallet, setWallet] = useState<Wallet | "">(store.payment_wallet);

  return (
    <section className="card space-y-4 p-5" aria-labelledby="payments-title">
      <div>
        <h2 id="payments-title" className="font-semibold">Wallet payments</h2>
        <p className="mt-1 text-sm text-stone-600">
          Customers can pay you before pickup, straight to your own wallet. Hanapp never holds the money and can&apos;t see
          your wallet, so always check that the payment arrived before you tap &ldquo;Payment received&rdquo;.
        </p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="payment_wallet">Accept payments through</label>
          <select className="input" id="payment_wallet" name="payment_wallet" value={wallet} onChange={(e) => setWallet(e.target.value as Wallet | "")}>
            <option value="">Cash at the store only</option>
            {Object.entries(WALLET_LABEL).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
        {wallet && (
          <>
            <div>
              <label className="label" htmlFor="payment_account_name">Account name</label>
              <input className="input" id="payment_account_name" name="payment_account_name" defaultValue={store.payment_account_name} maxLength={80} required placeholder="As shown in the app, e.g. BE*****N S." />
              <p className="hint">Customers compare this with the name in their app before sending.</p>
            </div>
            <div>
              <label className="label" htmlFor="payment_account_number">
                {wallet === "qrph" ? "Account number" : "Mobile number"}{" "}
                <span className="font-normal text-stone-500">(optional if you add a QR code)</span>
              </label>
              <input className="input" id="payment_account_number" name="payment_account_number" inputMode="tel" defaultValue={store.payment_account_number} maxLength={30} />
            </div>
          </>
        )}
        <FormMessage state={state} />
        <SubmitButton pending={pending} className="btn-primary">Save payment settings</SubmitButton>
      </form>
      {wallet && (
        <div className="border-t border-line pt-4">
          <p className="label">Payment QR code</p>
          <p className="mb-3 text-sm text-stone-600">Save your QR from your wallet app, then upload it here. Anyone who opens your store can see it.</p>
          <ImageUpload kind="qr" storeId={store.id} path={store.payment_qr_path} />
        </div>
      )}
    </section>
  );
}
