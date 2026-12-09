"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { OpenBadge } from "@/components/badges";
import { Icon } from "@/components/icons";
import { StoreAvatar } from "@/components/store-avatar";
import { distanceKm } from "@/lib/format";

export type StoreCard = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  status: { open: boolean; label: string };
};

const RADII = [1, 3, 5, 10, 25];

export function StoreList({ stores }: { stores: StoreCard[] }) {
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [radius, setRadius] = useState(5);
  const [geoError, setGeoError] = useState("");
  const [locating, setLocating] = useState(false);

  const shown = useMemo(() => {
    if (!here) return stores.map((s) => ({ ...s, km: null as number | null }));
    return stores
      .map((s) => ({
        ...s,
        km: s.latitude != null && s.longitude != null ? distanceKm(here, { lat: s.latitude, lng: s.longitude }) : null,
      }))
      .filter((s) => s.km != null && s.km <= radius)
      .sort((a, b) => a.km! - b.km!);
  }, [stores, here, radius]);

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
        <span className="ml-auto text-stone-500">{shown.length} store{shown.length === 1 ? "" : "s"}</span>
      </div>
      {geoError && <p className="mb-3 text-sm text-red-700">{geoError}</p>}

      {shown.length === 0 ? (
        <div className="card p-8 text-center text-stone-600">
          No stores found. Try a different name, category, or a wider distance.
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {shown.map((s) => (
            <li key={s.id}>
              <Link href={`/stores/${s.id}`} className="card spring flex h-full gap-3 p-4">
                <StoreAvatar name={s.name} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-sans text-base font-semibold tracking-normal text-ink">{s.name}</h2>
                    {s.km != null && <span className="shrink-0 text-xs text-muted">{s.km.toFixed(1)} km</span>}
                  </div>
                  <p className="text-xs font-semibold text-brand-700">{s.category}</p>
                  {s.address && <p className="text-sm text-stone-600">{s.address}</p>}
                  <div className="mt-auto pt-1.5">
                    <OpenBadge open={s.status.open} label={s.status.label} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
