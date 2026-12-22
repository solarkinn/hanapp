"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { OpenBadge } from "@/components/badges";
import { Icon } from "@/components/icons";
import { FavoriteButton } from "@/components/favorite-button";
import { StorePhoto } from "@/components/store-photo";
import { useFavorites } from "@/lib/favorites";
import { distanceKm } from "@/lib/format";
import { WALLET_LABEL, type Wallet } from "@/lib/order-types";

export type StoreCard = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  status: { open: boolean; label: string };
  photo_path: string;
  wallet: Wallet | null;
};

const toggleStyle = (on: boolean) => `btn ${on ? "bg-brand-700 text-white" : "bg-white text-ink shadow-lift"}`;

const RADII = [1, 3, 5, 10, 25];

export function StoreList({ stores }: { stores: StoreCard[] }) {
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [radius, setRadius] = useState(5);
  const [geoError, setGeoError] = useState("");
  const [locating, setLocating] = useState(false);

  const [openOnly, setOpenOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const favorites = useFavorites();

  const nearby = useMemo(() => {
    if (!here) return stores.map((s) => ({ ...s, km: null as number | null }));
    return stores
      .map((s) => ({
        ...s,
        km: s.latitude != null && s.longitude != null ? distanceKm(here, { lat: s.latitude, lng: s.longitude }) : null,
      }))
      .filter((s) => s.km != null && s.km <= radius)
      .sort((a, b) => a.km! - b.km!);
  }, [stores, here, radius]);
  const shown = nearby.filter((s) => (!openOnly || s.status.open) && (!favoritesOnly || favorites.ids.has(s.id)));

  function locate() {
    if (!navigator.geolocation) return setGeoError("Your browser can't share location.");
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setHere({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setGeoError("Couldn't get your location. Check your browser's location permission.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        {here ? (
          <>
            <span className="text-stone-600">Within</span>
            <select className="input w-auto py-1.5" value={radius} onChange={(e) => setRadius(Number(e.target.value))} aria-label="Distance">
              {RADII.map((r) => (
                <option key={r} value={r}>{r} km</option>
              ))}
            </select>
            <span className="text-stone-600">of you</span>
            <button className="btn-ghost py-1.5" onClick={() => setHere(null)}>Clear</button>
          </>
        ) : (
          <button className="btn-secondary" onClick={locate} disabled={locating}>
            <Icon name="pin" size={16} className="text-brand-700" />
            {locating ? "Locating…" : "Near me"}
          </button>
        )}
        <button type="button" className={toggleStyle(openOnly)} aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}>
          <Icon name="clock" size={16} />
          Open now
        </button>
        <button type="button" className={toggleStyle(favoritesOnly)} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)}>
          <Icon name="heart" size={16} />
          Favorites
        </button>
        <span className="ml-auto text-stone-500">{shown.length} store{shown.length === 1 ? "" : "s"}</span>
      </div>
      {geoError && <p className="mb-3 text-sm text-red-700">{geoError}</p>}

      {shown.length === 0 ? (
        <div className="card p-8 text-center text-stone-600">
          {favoritesOnly && !favorites.ids.size
            ? "No favorites yet. Tap the heart on a store to keep it here."
            : "No stores found. Try a different name, category, or fewer filters."}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => (
            <li key={s.id} className="relative">
              <Link href={`/stores/${s.id}`} className="card spring flex h-full flex-col overflow-hidden">
                <span className="relative block aspect-[16/10] w-full overflow-hidden">
                  <StorePhoto store={s} />
                </span>
                <span className="flex flex-1 flex-col gap-1 p-4">
                  <span className="flex items-start justify-between gap-2">
                    <h2 className="font-sans text-base font-semibold tracking-normal text-ink">{s.name}</h2>
                    {s.km != null && <span className="shrink-0 text-xs text-muted">{s.km.toFixed(1)} km</span>}
                  </span>
                  <span className="text-xs font-semibold text-brand-700">{s.category}</span>
                  {s.address && <span className="text-sm text-stone-600">{s.address}</span>}
                  <span className="mt-auto flex flex-wrap gap-1.5 pt-2">
                    <OpenBadge open={s.status.open} label={s.status.label} />
                    {s.wallet && (
                      <span className="pill bg-well text-stone-700">
                        <Icon name="wallet" size={13} />
                        {s.wallet === "qrph" ? "QR Ph" : WALLET_LABEL[s.wallet]}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
              <FavoriteButton storeId={s.id} storeName={s.name} className="absolute top-3 right-3" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
