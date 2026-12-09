"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", label: "Today", icon: "🏠" },
  { href: "/dashboard/products", label: "Products", icon: "📦" },
  { href: "/dashboard/sales", label: "Sales", icon: "🧾" },
  { href: "/dashboard/reports", label: "Reports", icon: "📄" },
  { href: "/dashboard/store", label: "Store", icon: "🏪" },
];

export function DashboardNav() {
  const path = usePathname();
  if (path.startsWith("/dashboard/setup")) return null;
  return <NavTabs path={path} />;
}

/** Tabs without hooks, also used as the Suspense fallback while the pathname resolves. */
export function NavTabs({ path }: { path: string }) {
  const active = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));
  return (
    <nav
      aria-label="Store dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white sm:static sm:rounded-2xl sm:border"
    >
      <ul className="mx-auto grid max-w-5xl grid-cols-5">
        {TABS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              aria-current={active(t.href) ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold sm:flex-row sm:justify-center sm:gap-2 sm:py-3 sm:text-sm ${
                active(t.href) ? "text-brand-700" : "text-stone-500 hover:text-ink"
              }`}
            >
              <span aria-hidden className="text-lg sm:text-base">{t.icon}</span>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
