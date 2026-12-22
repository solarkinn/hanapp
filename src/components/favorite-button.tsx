"use client";

import { Icon } from "@/components/icons";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({ storeId, storeName, className = "" }: { storeId: string; storeName: string; className?: string }) {
  const { ids, toggle } = useFavorites();
  const on = ids.has(storeId);
  return (
    <button
      type="button"
      onClick={() => toggle(storeId)}
      aria-pressed={on}
      aria-label={`Favorite ${storeName}`}
      className={`glass spring grid size-11 place-items-center rounded-full ${on ? "text-red-600" : "text-ink"} ${className}`}
    >
      <Icon name="heart" size={20} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
