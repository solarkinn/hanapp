/** Rounded-square avatar with a store's initials, e.g. "MB" for Mang Ben Hardware. */
export function StoreAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const initials =
    name
      .split(/\s+/)
      .filter((w) => /^[A-Za-z0-9]/.test(w))
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "?";
  const box = { sm: "size-8 rounded-full text-xs", md: "size-11 rounded-[14px] text-sm", lg: "size-12 rounded-2xl text-base" }[size];
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center bg-brand-50 font-display font-black text-brand-700 ${box}`}>
      {initials}
    </span>
  );
}
