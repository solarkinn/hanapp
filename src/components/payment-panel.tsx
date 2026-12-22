"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { fetchReceipt, submitPayment } from "@/app/orders/actions";
import { Icon } from "@/components/icons";
import { formatPeso } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { savedCustomer } from "@/lib/order-device";
import { WALLET_LABEL, type Receipt } from "@/lib/order-types";

const POLL_MS = 15_000;

function CopyRow({ label, value, copy = value }: { label: string; value: string; copy?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        {/* Never shortened: customers compare these before sending money. */}
        <p className="font-semibold wrap-anywhere">{value}</p>
      </div>
      <button
        type="button"
        className="btn-ghost min-h-10 shrink-0 px-3 py-1.5"
        aria-label={`Copy ${label.toLowerCase()}`}
        onClick={() =>
          navigator.clipboard?.writeText(copy).then(
            () => setCopied(true),
            () => {},
          )
        }
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/**
 * Pay the store directly from a wallet app, then send the reference number.
 * Nothing here says "paid" until the store confirms that the money arrived.
 */
export function PaymentPanel({
  receipt,
  onReceipt,
  startOpen = false,
}: {
  receipt: Receipt;
  onReceipt: (receipt: Receipt) => void;
  startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState(() => (typeof window === "undefined" ? "" : (savedCustomer()?.phone ?? "")));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const { payment } = receipt.store;
  const waiting = receipt.status === "pending" && receipt.paymentStatus === "submitted";

  const poll = useEffectEvent(async () => {
    const next = await fetchReceipt(receipt.id).catch(() => null);
    if (next && next.paymentStatus !== "submitted") onReceipt(next);
  });
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => {
      if (!document.hidden) void poll();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [waiting]);

  if (waiting) {
    return (
      <div role="status" className="card flex gap-3 p-4 text-sm">
        <Icon name="clock" size={20} className="mt-0.5 shrink-0 text-amber-700" />
        <div>
          <p className="font-semibold">{receipt.store.name} is checking your payment</p>
          <p className="text-stone-600">
            Reference {receipt.paymentRef}. Your items stay reserved while they check. This updates on its own.
          </p>
        </div>
      </div>
    );
  }
  if (receipt.status !== "pending" || !payment || receipt.paymentStatus === "confirmed") return null;

  const qr = mediaUrl(payment.qrPath);
  const wallet = payment.wallet === "qrph" ? "your bank or wallet app" : WALLET_LABEL[payment.wallet];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    start(async () => {
      const res = await submitPayment(receipt.id, reference, phone);
      if (!res.receipt) return setError(res.error ?? "Couldn't send the reference number.");
      onReceipt(res.receipt);
    });
  }

  return (
    <section className="card p-4" aria-label="Pay before pickup">
      {receipt.paymentStatus === "rejected" && (
        <p role="alert" className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          The store couldn&apos;t find your payment. Check the reference number and send it again, or call the store. Don&apos;t pay twice.
        </p>
      )}
      {!open ? (
        <>
          <button type="button" className="btn-primary w-full" onClick={() => setOpen(true)}>
            <Icon name="wallet" size={18} />
            {receipt.paymentStatus === "rejected" ? "Send the reference again" : `Pay now with ${wallet}`}
          </button>
          <p className="mt-2 text-center text-xs text-muted">Or pay in cash when you pick up.</p>
        </>
      ) : (
        <>
          <h3 className="text-base">Pay {receipt.store.name}</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-stone-600">
            <li>
              Open {wallet} and send the exact amount
              {qr ? ". Scan the QR, or save it and upload it in the app if you're on one phone." : " to the number below."}
            </li>
            <li>Check that the account name matches before you send.</li>
            <li>Copy the reference number from the app&apos;s receipt and enter it here.</li>
          </ol>
          {qr && (
            <a href={qr} target="_blank" rel="noreferrer" className="relative mx-auto mt-4 block size-52 overflow-hidden rounded-2xl ring-1 ring-line">
              <Image src={qr} alt={`${receipt.store.name} payment QR code. Opens full size.`} fill unoptimized className="bg-white object-contain p-4" />
            </a>
          )}
          <div className="mt-3 divide-y divide-line border-y border-line text-sm">
            <CopyRow label="Amount" value={formatPeso(receipt.total)} copy={receipt.total.toFixed(2)} />
            <CopyRow label="Account name" value={payment.accountName} />
            {payment.accountNumber && <CopyRow label="Account number" value={payment.accountNumber} />}
          </div>
          <form onSubmit={submit} className="mt-3 space-y-2">
            <label className="block text-xs font-semibold text-stone-700">
              Reference number
              <input
                className="input mt-1 shadow-none ring-1 ring-line"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                autoComplete="off"
                maxLength={40}
                required
              />
            </label>
            <label className="block text-xs font-semibold text-stone-700">
              Mobile number used for this order
              <input
                className="input mt-1 shadow-none ring-1 ring-line"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                inputMode="tel"
                placeholder="0917 123 4567"
                maxLength={20}
                required
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button className="btn-primary w-full" disabled={pending}>
              {pending ? "Sending…" : "I've paid, notify the store"}
            </button>
          </form>
          <p className="mt-2 text-center text-xs text-muted">
            The money goes straight to the store, not to Hanapp. The store handles any refund.
          </p>
        </>
      )}
    </section>
  );
}
