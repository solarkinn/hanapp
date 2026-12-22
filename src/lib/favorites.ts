"use client";

import { useMemo, useSyncExternalStore } from "react";

// Favorite stores live on this device only, so guests can use them without an account.
const KEY = "hanapp:favorites";
const EVENT = "hanapp:favorites-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): string[] {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const ids = useMemo(() => new Set(parse(raw)), [raw]);
  function toggle(id: string) {
    const current = parse(read());
    const next = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current].slice(0, 200);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return; // Storage is full or disabled.
    }
    window.dispatchEvent(new Event(EVENT));
  }
  return { ids, toggle };
}
