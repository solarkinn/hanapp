"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/dashboard/products", label: "Products", icon: "box" },
  { href: "/dashboard/sales", label: "Sales", icon: "receipt" },
  { href: "/dashboard/reports", label: "Reports", icon: "report" },
  { href: "/dashboard/store", label: "Store", icon: "store" },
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
      className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-full p-1.5 sm:static sm:mx-auto sm:w-fit"
    >
      <ul className="grid grid-cols-5 gap-1 sm:flex">
        {TABS.map((t) => {
          const on = active(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`spring flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold max-[359px]:text-[10px] sm:flex-row sm:gap-2 sm:px-4 sm:py-2 sm:text-sm ${
                  on ? "bg-brand-700/10 text-brand-700" : "text-stone-600 hover:text-ink"
                }`}
              >
                <Icon name={t.icon} size={20} strokeWidth={on ? 2.1 : 1.8} />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
