import Image from "next/image";
import { Icon, type IconName } from "@/components/icons";
import { StoreAvatar } from "@/components/store-avatar";
import { mediaUrl } from "@/lib/media";

/** Icon and soft tint for each store category, used by filters and photo placeholders. */
const CATEGORY_LOOK: Record<string, { icon: IconName; tint: string }> = {
  "Hardware & Construction": { icon: "hammer", tint: "bg-amber-50 text-amber-800" },
  "School & Office Supplies": { icon: "pencil", tint: "bg-sky-50 text-sky-800" },
  "Sari-sari & Convenience": { icon: "store", tint: "bg-brand-50 text-brand-800" },
  "Phone & Gadget Accessories": { icon: "gadget", tint: "bg-indigo-50 text-indigo-800" },
  "Pharmacy & Health": { icon: "pill", tint: "bg-rose-50 text-rose-800" },
  "Grocery & Food": { icon: "basket", tint: "bg-lime-50 text-lime-800" },
  "Bakery & Snacks": { icon: "bread", tint: "bg-orange-50 text-orange-800" },
  "Clothing & Footwear": { icon: "bag", tint: "bg-fuchsia-50 text-fuchsia-800" },
  "Pet Supplies": { icon: "paw", tint: "bg-yellow-50 text-yellow-800" },
};

export const categoryLook = (category: string) => CATEGORY_LOOK[category] ?? { icon: "tag" as const, tint: "bg-well text-stone-600" };

/** The store's photo filling its (relative, sized) parent, or a category-tinted placeholder. */
export function StorePhoto({ store, eager = false }: { store: { name: string; category: string; photo_path: string }; eager?: boolean }) {
  const url = mediaUrl(store.photo_path);
  // Photos are already resized when the owner uploads them, so they are served as they are.
  if (url) return <Image src={url} alt={`${store.name} storefront`} fill unoptimized loading={eager ? "eager" : "lazy"} className="object-cover" />;
  const look = categoryLook(store.category);
  return (
    <span aria-hidden className={`absolute inset-0 grid place-items-center overflow-hidden ${look.tint}`}>
      <Icon name={look.icon} size={150} strokeWidth={1} className="absolute -right-5 -bottom-8 opacity-15" />
      <StoreAvatar name={store.name} size="lg" />
    </span>
  );
}
