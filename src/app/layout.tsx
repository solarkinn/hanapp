import type { Metadata, Viewport } from "next";
import { Lato, Poppins } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["500", "600", "700"] });
const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: { default: "Hanapp: Know if it's in stock before you go", template: "%s · Hanapp" },
  description:
    "Ask any partner store \"May stock ba kayo?\" and get an accurate answer in seconds. Inventory and daily sales reports for small businesses in the Philippines.",
};

export const viewport: Viewport = { themeColor: "#0f766e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${lato.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-paper/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-brand-700">
              <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-brand-700 text-sm text-white">
                h
              </span>
              Hanapp
            </Link>
            <Suspense fallback={<div className="h-9 w-40" />}>
              <SiteNav />
            </Suspense>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
          <p>
            Hanapp · Know if it&apos;s in stock before you go ·{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-brand-700">
              Privacy notice
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
