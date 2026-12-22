import type { Metadata, Viewport } from "next";
import { Inter, Nunito } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { PiloAvatar } from "@/components/pilo";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

// Inter for UI text. Headings use the system's rounded face (SF Pro Rounded on Apple), with Nunito elsewhere.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["700", "800", "900"] });

export const metadata: Metadata = {
  title: { default: "Hanapp: Know if it's in stock before you go", template: "%s · Hanapp" },
  description:
    "Ask any partner store \"May stock ba kayo?\" and get an accurate answer in seconds. Inventory and daily sales reports for small businesses in the Philippines.",
};

export const viewport: Viewport = { themeColor: "#f6f8f8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${nunito.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-30 border-b border-white/60 bg-paper/75 backdrop-blur-[22px] backdrop-saturate-180">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
            <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-xl font-black text-brand-700">
              <PiloAvatar size={34} />
              {/* The narrowest phones show Pilo alone, leaving room for the menu. */}
              <span className="max-[379px]:sr-only">hanapp</span>
            </Link>
            <Suspense fallback={<div className="h-9 w-40" />}>
              <SiteNav />
            </Suspense>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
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
