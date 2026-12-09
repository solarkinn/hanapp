import { Permanent_Marker } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { Pilo } from "@/components/pilo";
import { LandingDemo } from "./landing-demo";
import { Awning, Bunting, CardboardSign } from "./landing-parts";
import { LandingNumbers } from "./landing-numbers";
import { type LandingPhoto, licenseUrl, PHOTOS } from "./landing-photos";
import { LandingServices } from "./landing-services";
import { OwnerPreview } from "./owner-preview";

// Marker lettering, like the cardboard signs taped to every tindahan grille.
const marker = Permanent_Marker({ variable: "--font-permanent-marker", subsets: ["latin"], weight: "400" });

const STORE_TYPES = [
  { label: "Hardware", category: "Hardware & Construction", tilt: -4 },
  { label: "School supplies", category: "School & Office Supplies", tilt: 3 },
  { label: "Sari-sari", category: "Sari-sari & Convenience", tilt: -2 },
  { label: "Botika", category: "Pharmacy & Health", tilt: 4 },
  { label: "Gadgets", category: "Phone & Gadget Accessories", tilt: -3 },
  { label: "Grocery", category: "Grocery & Food", tilt: 2 },
];

// Woven banig pattern for the owners' panel.
const BANIG =
  "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.05) 0 12px, transparent 12px 24px), repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.05) 0 12px, transparent 12px 24px)";

/** A photo filling its (positioned, sized) parent. */
function Photo({
  photo,
  sizes,
  priority = false,
  focus = photo.focus,
}: {
  photo: LandingPhoto;
  sizes: string;
  priority?: boolean;
  /** Overrides the photo's own focal point for this crop. */
  focus?: string;
}) {
  return <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
      style={focus ? { objectPosition: focus } : undefined}
    />;
}

/** A mosaic tile: a real store with a cardboard caption naming the place. */
function StoreTile({ photo, tilt, className = "" }: { photo: LandingPhoto; tilt: number; className?: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-[26px] bg-well shadow-soft ${className}`}>
      <Photo photo={photo} sizes="(min-width: 1024px) 480px, 50vw" />
      <figcaption className="absolute bottom-3 left-3">
        <CardboardSign tilt={tilt} className="text-sm sm:text-base">
          {photo.place}
        </CardboardSign>
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <div className={`${marker.variable} overflow-x-clip`}>
      {/* Hero: the painted-sign question beside a real store, with Pilo answering for it */}
      <section>
        <Bunting className="mx-auto max-w-6xl" />
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="inline-block -rotate-1 rounded-2xl bg-white px-5 pt-3 pb-4 shadow-[0_12px_22px_-14px_rgb(17_24_39/0.6)] ring-4 ring-[#3b2412]">
              <p className="font-marker text-lg text-brand-700">Para sa bawat tindahan</p>
              <h1 className="text-[clamp(2.75rem,8vw,4.5rem)] leading-[0.95] font-black tracking-[-0.03em]">
                May stock ba kayo?
              </h1>
            </div>
            <p className="mt-6 max-w-md text-lg text-stone-700">
              Know before you walk over. Ask any store on Hanapp and Pilo answers from its live inventory: if it&apos;s
              there, how much, and if it&apos;s running low. In English, Filipino or Taglish.
            </p>
            <form action="/stores" role="search" className="card mt-6 flex max-w-md items-center gap-2 rounded-full py-1 pr-1 pl-5">
              <Icon name="search" size={18} className="shrink-0 text-muted" />
              <input
                name="q"
                placeholder="Find a store, e.g. hardware"
                aria-label="Search stores"
                className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-stone-400"
              />
              <button className="btn-primary">Search</button>
            </form>
            <p className="mt-3 text-sm text-stone-600">
              Own a store?{" "}
              <Link href="/signup?role=owner" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                Put it on Hanapp
              </Link>
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] lg:mr-0">
            {/* The store front: awning over a real kiosk */}
            <Awning />
            <div className="relative aspect-[4/5] overflow-hidden rounded-b-[28px] bg-well shadow-soft">
              <Photo photo={PHOTOS.kiosk} sizes="(min-width: 1024px) 460px, 92vw" priority />
            </div>
            <div className="absolute top-20 left-4">
              <CardboardSign tilt={-6} className="text-lg">
                Bukas po!
              </CardboardSign>
            </div>
            {/* Polaroid of the store cat, taped to the corner */}
            <figure className="absolute top-14 -right-2 w-28 rotate-6 bg-white p-1.5 pb-5 shadow-[0_14px_24px_-12px_rgb(17_24_39/0.5)] sm:-right-6 sm:w-36">
              <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3 bg-white/70 shadow-sm" />
              <div className="relative aspect-square">
                <Photo photo={PHOTOS.storeCat} sizes="144px" />
              </div>
            </figure>

            <div className="relative z-10 mx-3 -mt-44 sm:mx-6">
              <Pilo
                size={88}
                idle
                alt="Pilo the pilandok, Hanapp's helper"
                className="absolute -top-[100px] left-3 z-20"
              />
              <LandingDemo />
            </div>
          </div>
        </div>
      </section>

      {/* What you can do, for each side of the counter */}
      <section aria-labelledby="services" className="mx-auto mt-20 max-w-5xl px-4 sm:mt-28">
        <h2 id="services" className="mb-6 text-3xl leading-tight sm:text-4xl">Everything you need, sa iisang app</h2>
        <LandingServices />
      </section>

      {/* Story band: one line in Filipino over a real store */}
      <section aria-labelledby="story" className="mx-auto mt-20 max-w-6xl px-4 sm:mt-28">
        <figure className="relative isolate flex min-h-[560px] items-end overflow-hidden rounded-[36px] sm:min-h-[520px]">
          {/* Keep the owner at the counter in view above the text */}
          <Photo photo={PHOTOS.caviteOwners} sizes="(min-width: 1152px) 1152px, 100vw" focus="68% 20%" />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-[#0b3b37] via-[#0b3b37]/55 to-transparent" />
          <div className="relative p-6 text-white sm:p-12">
            <h2 id="story" className="max-w-2xl text-4xl leading-[1.05] sm:text-6xl">
              Maliit man ang tindahan, malaki ang pangarap.
            </h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">
              Every sari-sari, bakery and hardware store is somebody&apos;s livelihood. Hanapp helps the customers
              nearby find them.
            </p>
            <figcaption className="mt-5">
              <CardboardSign tilt={-2} className="text-sm sm:text-base">
                {PHOTOS.caviteOwners.place}
              </CardboardSign>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* The businesses Hanapp is for, shown as they are */}
      <section aria-labelledby="tindahan" className="mx-auto mt-20 max-w-5xl px-4 sm:mt-28">
        <div className="max-w-2xl">
          <h2 id="tindahan" className="text-3xl leading-tight sm:text-5xl">
            For the stores that keep every barangay running
          </h2>
          <p className="mt-3 text-lg text-stone-700">
            The sari-sari on the corner, the bakery that opens at dawn, the plant seller at the palengke. Hanapp gives
            them what big chains have: a shelf customers can check from home.
          </p>
        </div>
        <div className="mt-8 grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 lg:grid-cols-3">
          <StoreTile photo={PHOTOS.plantSeller} tilt={3} className="row-span-2" />
          <StoreTile photo={PHOTOS.bakery} tilt={-2} className="lg:row-span-2" />
          <StoreTile photo={PHOTOS.riceStore} tilt={2} className="lg:row-span-2" />
        </div>

        <h3 className="mt-12 text-xl">Find your kind of tindahan</h3>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-7">
          {STORE_TYPES.map((t) => (
            <li key={t.label}>
              <Link href={`/stores?category=${encodeURIComponent(t.category)}`} className="spring inline-block">
                <CardboardSign tilt={t.tilt} className="px-5 py-3 text-2xl sm:text-3xl">
                  {t.label}
                </CardboardSign>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Suspense fallback={null}>
        <LandingNumbers />
      </Suspense>

      {/* For owners, framed around the suki: a working stepper over a real store */}
      <section aria-labelledby="owners" className="mx-auto mt-20 max-w-5xl px-4 sm:mt-28">
        <div className="overflow-hidden rounded-[36px] bg-[#0b3b37] text-white" style={{ backgroundImage: BANIG }}>
          <div aria-hidden className="flex h-3">
            {["#ffc93c", "#e8574a", "#0f766e", "#3b82f6", "#ffc93c", "#e8574a"].map((c, i) => (
              <span key={i} className="flex-1" style={{ background: c }} />
            ))}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
            <div>
              <h2 id="owners" className="text-3xl leading-tight sm:text-4xl">Let your suki check before they come over</h2>
              <p className="mt-3 max-w-md text-brand-50/90">
                Tap + when a delivery arrives and − when something sells. Pilo tells customers what you have right away,
                and you get a Daily Sales Report PDF at closing.
              </p>
              <Link href="/signup?role=owner" className="btn mt-6 bg-white text-[#0b3b37] hover:bg-brand-50">
                Set up my store
              </Link>
            </div>
            <div>
              <figure className="relative aspect-[4/3] overflow-hidden rounded-[26px] bg-white/10">
                <Photo photo={PHOTOS.samalStore} sizes="(min-width: 1024px) 440px, 90vw" />
                <figcaption className="absolute top-3 left-3">
                  <CardboardSign tilt={-3} className="text-sm sm:text-base">
                    {PHOTOS.samalStore.place}
                  </CardboardSign>
                </figcaption>
              </figure>
              <div className="relative -mt-14 px-3 sm:px-5">
                <OwnerPreview />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing banner */}
      <section aria-labelledby="pabili" className="mx-auto mt-20 max-w-5xl px-4 sm:mt-28">
        <div className="relative overflow-hidden rounded-[36px] bg-[#ffcf4a] px-6 pt-12 sm:px-10">
          <Bunting className="absolute inset-x-0 top-0" flags={18} />
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="text-center sm:pb-10 sm:text-left">
              <h2 id="pabili" className="font-marker text-5xl font-normal tracking-normal text-[#3b2412] sm:text-6xl">
                Pabili po!
              </h2>
              <p className="mt-2 max-w-sm text-[#3b2412]">Find a store near you and ask what&apos;s on the shelf today.</p>
              <Link href="/stores" className="btn-primary mt-5">
                Find a store
              </Link>
            </div>
            <Pilo size={190} className="shrink-0" />
          </div>
        </div>
      </section>

      <section aria-label="Photo credits" className="mx-auto mt-8 mb-12 max-w-5xl px-4 text-xs text-muted">
        <p>
          Photos of Philippine stores from Wikimedia Commons, resized from the originals. The stores shown are not affiliated with Hanapp.{" "}
          {Object.values(PHOTOS).map((p, i, all) => (
            <span key={p.src}>
              <a href={p.sourceUrl} className="underline underline-offset-2 hover:text-brand-700">
                {p.place}
              </a>{" "}
              by {p.author},{" "}
              <a href={licenseUrl(p)} className="underline underline-offset-2 hover:text-brand-700">
                {p.license}
              </a>
              {i < all.length - 1 ? "; " : "."}
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
