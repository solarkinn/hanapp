"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";

export type LatLng = { lat: number; lng: number };

// Manila, for owners who haven't pinned anything yet.
const DEFAULT_CENTER: LatLng = { lat: 14.5995, lng: 120.9842 };

// Our own teal pin: Leaflet's default marker images don't resolve through the bundler.
const PIN = L.divIcon({
  className: "",
  html: `<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true" style="filter:drop-shadow(0 4px 6px rgb(0 0 0 / .25))">
    <path d="M16 41S3 27.6 3 15.5a13 13 0 0 1 26 0C29 27.6 16 41 16 41z" fill="#0f766e" stroke="#fff" stroke-width="2.5"/>
    <circle cx="16" cy="15.5" r="5" fill="#fff"/></svg>`,
  iconSize: [32, 42],
  iconAnchor: [16, 41],
});

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * Lets an owner find their store on a map and pin it: tap to drop the pin, drag to fine-tune.
 * "Find my address" jumps the map to the typed address so they don't have to pan from Manila.
 */
export function MapPicker({
  value,
  onChange,
  getAddress,
}: {
  value: LatLng | null;
  onChange: (pos: LatLng) => void;
  /** The address the owner typed in the form, for "Find my address". */
  getAddress: () => string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [findMsg, setFindMsg] = useState("");

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Create the map once.
  useEffect(() => {
    if (!el.current) return;
    const start = value ?? DEFAULT_CENTER;
    const m = L.map(el.current, { zoomControl: true, attributionControl: true }).setView([start.lat, start.lng], value ? 17 : 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => onChangeRef.current({ lat: round6(e.latlng.lat), lng: round6(e.latlng.lng) }));
    map.current = m;
    // Leaflet measures its box once; re-measure when it changes (lazy-load swap, rotation, resize),
    // otherwise only part of the map gets tiles.
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(el.current);
    return () => {
      resize.disconnect();
      m.remove();
      map.current = null;
      marker.current = null;
    };
    // The initial view only; later changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the pin in sync with the coordinates (map tap, drag, "use my location" or typed numbers).
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!value) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      marker.current = L.marker([value.lat, value.lng], { icon: PIN, draggable: true, keyboard: true, title: "Your store" }).addTo(m);
      marker.current.on("dragend", () => {
        const p = marker.current!.getLatLng();
        onChangeRef.current({ lat: round6(p.lat), lng: round6(p.lng) });
      });
    } else {
      marker.current.setLatLng([value.lat, value.lng]);
    }
    if (!m.getBounds().pad(-0.2).contains([value.lat, value.lng])) m.panTo([value.lat, value.lng]);
  }, [value]);

  async function findAddress() {
    const q = getAddress().trim();
    if (!q) return setFindMsg("Type your street address and city above first.");
    setFindMsg("Looking for your address…");
    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.search = new URLSearchParams({ q, format: "jsonv2", limit: "1", countrycodes: "ph" }).toString();
      const res = await fetch(url, { headers: { "accept-language": "en" } });
      const [hit] = (await res.json()) as { lat: string; lon: string }[];
      if (!hit) return setFindMsg("Couldn't find that address. Move the map to your area and tap your store.");
      map.current?.setView([Number(hit.lat), Number(hit.lon)], 17);
      setFindMsg("Found your area. Now tap exactly where your store is.");
    } catch {
      setFindMsg("Couldn't search right now. Move the map to your area and tap your store.");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-stone-600">Tap the map to drop your pin. Drag it to fine-tune.</p>
        <button type="button" className="btn-ghost px-2 py-1.5 text-sm" onClick={findAddress}>
          <Icon name="search" size={16} />
          Find my address
        </button>
      </div>
      <div
        ref={el}
        role="application"
        aria-label="Map. Tap to place your store's pin."
        className="relative z-0 h-72 w-full overflow-hidden rounded-[22px] border border-stone-200 bg-stone-100 sm:h-80"
      />
      {findMsg && <p className="hint" role="status">{findMsg}</p>}
    </div>
  );
}
