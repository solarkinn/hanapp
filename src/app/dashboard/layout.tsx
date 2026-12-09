import { Suspense } from "react";
import { DashboardNav, NavTabs } from "./nav";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-4 pb-28 sm:pb-10">
      <Suspense fallback={<NavTabs path="" />}>
        <DashboardNav />
      </Suspense>
      <div className="mt-5">{children}</div>
    </div>
  );
}
