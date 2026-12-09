"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const INTERVAL_MS = 30_000;

/**
 * Keeps the dashboard current without a reload: re-renders it on the server every 30 seconds
 * while the tab is visible, and right away when the owner comes back to the tab.
 */
export function LiveRefresh({ updatedAt }: { updatedAt: string }) {
  const router = useRouter();

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(tick, INTERVAL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router]);

  return (
    <span className="pill bg-white text-stone-700 shadow-lift" role="status">
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-brand-600" />
      </span>
      Live · updated {updatedAt}
    </span>
  );
}
