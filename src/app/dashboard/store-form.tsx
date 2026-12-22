"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { FormMessage } from "@/components/form-message";
import { Icon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { DAYS, STORE_CATEGORIES } from "@/lib/constants";
import type { Store, StoreHours } from "@/lib/types";
import { saveStore } from "./actions";

// Leaflet reads `window` when imported, and most owners never open the map: load it on demand.
const MapPicker = dynamic(() => import("./map-picker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-[22px] bg-stone-100 sm:h-80" />,
});

const DEFAULT_HOURS: StoreHours = Object.fromEntries(
  DAYS.map((d) => [d.key, d.key === "sun" ? null : { open: "08:00", close: "18:00" }]),
);

export function StoreForm({ store }: { store?: Store }) {
  const { state, pending, onSubmit } = useFormAction(saveStore);
  const [hours, setHours] = useState<StoreHours>(store?.hours ?? DEFAULT_HOURS);
  const [coords, setCoords] = useState({
    lat: store?.latitude?.toString() ?? "",
    lng: store?.longitude?.toString() ?? "",
  });
  const [geoMsg, setGeoMsg] = useState("");
  const [showMap, setShowMap] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const lat = Number(coords.lat);
  const lng = Number(coords.lng);
  const pinned =
    coords.lat.trim() !== "" && coords.lng.trim() !== "" && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
      ? { lat, lng }
      : null;

  function addressQuery() {
    const form = formRef.current;
    const field = (name: string) => (form?.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? "";
    return [field("address"), field("city"), "Philippines"].filter(Boolean).join(", ");
  }

  const setDay = (key: keyof StoreHours, value: StoreHours[keyof StoreHours]) => setHours((h) => ({ ...h, [key]: value }));

  function useMyLocation() {
    setGeoMsg("Locating…");
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) });
        setGeoMsg(showMap ? "Pin moved to where you are. Drag it if the store is somewhere else." : "Location set. Make sure you're at the store.");
      },
      () => setGeoMsg("Couldn't get your location."),
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6">
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Store details</h2>
        <div>
          <label className="label" htmlFor="name">Store name</label>
          <input className="input" id="name" name="name" defaultValue={store?.name} required maxLength={80} placeholder="e.g. Mang Ben Hardware" />
        </div>
        <div>
          <label className="label" htmlFor="category">Business category</label>
          <select className="input" id="category" name="category" defaultValue={store?.category ?? ""} required>
            <option value="" disabled>Choose a category</option>
            {STORE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="description">Short description <span className="font-normal text-stone-500">(optional)</span></label>
          <textarea className="input" id="description" name="description" rows={2} maxLength={300} defaultValue={store?.description} placeholder="What do you sell? e.g. Plumbing, electrical and construction supplies." />
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Location</h2>
        <div>
          <label className="label" htmlFor="address">Street address</label>
          <input className="input" id="address" name="address" defaultValue={store?.address} required placeholder="e.g. 123 Rizal St., Brgy. San Roque" />
        </div>
        <div>
          <label className="label" htmlFor="city">City / municipality</label>
          <input className="input" id="city" name="city" defaultValue={store?.city} required placeholder="e.g. Quezon City" />
        </div>
        <div>
          <span className="label">Map pin <span className="font-normal text-stone-500">(optional, for &ldquo;near me&rdquo; search)</span></span>
          <div className="grid grid-cols-2 gap-2">
            <input className="input" name="latitude" inputMode="decimal" placeholder="Latitude" aria-label="Latitude" value={coords.lat} onChange={(e) => setCoords({ ...coords, lat: e.target.value })} />
            <input className="input" name="longitude" inputMode="decimal" placeholder="Longitude" aria-label="Longitude" value={coords.lng} onChange={(e) => setCoords({ ...coords, lng: e.target.value })} />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary px-3 py-2" onClick={() => setShowMap((v) => !v)} aria-expanded={showMap}>
              <Icon name="pin" size={16} />
              {showMap ? "Hide map" : pinned ? "Adjust pin on map" : "Pin it on the map"}
            </button>
            <button type="button" className="btn-ghost px-2 py-1.5" onClick={useMyLocation}>
              Use my current location
            </button>
          </div>
          {geoMsg && <p className="hint">{geoMsg}</p>}
          {showMap && (
            <div className="mt-3">
              <MapPicker
                value={pinned}
                onChange={(p) => {
                  setCoords({ lat: p.lat.toFixed(6), lng: p.lng.toFixed(6) });
                  setGeoMsg("");
                }}
                getAddress={addressQuery}
              />
            </div>
          )}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Opening hours</h2>
          <button
            type="button"
            className="btn-ghost px-2 py-1.5 text-xs"
            onClick={() => setHours(Object.fromEntries(DAYS.map((d) => [d.key, hours.mon ?? { open: "08:00", close: "18:00" }])))}
          >
            Copy Monday to all days
          </button>
        </div>
        {DAYS.map((d) => {
          const h = hours[d.key];
          return (
            <div key={d.key} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <span className="order-1 text-sm font-semibold sm:order-none">{d.short}</span>
              <input type="time" className="input order-3 min-w-0 py-2 sm:order-none" name={`open_${d.key}`} aria-label={`${d.label} opening time`} value={h?.open ?? ""} disabled={!h} onChange={(e) => setDay(d.key, { open: e.target.value, close: h?.close ?? "18:00" })} />
              <input type="time" className="input order-3 min-w-0 py-2 sm:order-none" name={`close_${d.key}`} aria-label={`${d.label} closing time`} value={h?.close ?? ""} disabled={!h} onChange={(e) => setDay(d.key, { open: h?.open ?? "08:00", close: e.target.value })} />
              <label className="order-2 flex min-h-10 items-center gap-1.5 justify-self-end text-sm text-stone-600 sm:order-none">
                <input type="checkbox" name={`closed_${d.key}`} className="size-4 accent-brand-700" checked={!h} onChange={(e) => setDay(d.key, e.target.checked ? null : { open: "08:00", close: "18:00" })} />
                Closed
              </label>
            </div>
          );
        })}
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">Contact details</h2>
        <p className="-mt-2 text-sm text-stone-600">Shown to customers when they want to reach you directly.</p>
        <div>
          <label className="label" htmlFor="contact_phone">Mobile / phone</label>
          <input className="input" id="contact_phone" name="contact_phone" type="tel" defaultValue={store?.contact_phone} placeholder="0917 123 4567" />
        </div>
        <div>
          <label className="label" htmlFor="contact_link">Facebook page or Messenger link</label>
          <input className="input" id="contact_link" name="contact_link" type="url" defaultValue={store?.contact_link} placeholder="https://m.me/yourstore" />
        </div>
        <div>
          <label className="label" htmlFor="contact_email">Email</label>
          <input className="input" id="contact_email" name="contact_email" type="email" defaultValue={store?.contact_email} />
        </div>
      </section>

      <div className="sticky bottom-20 space-y-2 sm:bottom-4">
        <FormMessage state={state} />
        <SubmitButton pending={pending} className="btn-primary w-full py-3">{store ? "Save changes" : "Create store"}</SubmitButton>
      </div>
    </form>
  );
}
