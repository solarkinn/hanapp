import Link from "next/link";
import { Icon } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";

const item = "spring flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink hover:bg-white/80";

export async function SiteNav() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <nav className="glass flex items-center gap-0.5 rounded-full p-1">
      <Link href="/stores" className={item}>
        <Icon name="search" size={18} className="text-brand-700" />
        <span className="hidden sm:inline">Find stores</span>
        <span className="max-[479px]:sr-only sm:hidden">Stores</span>
      </Link>
      <Link href="/orders" className={item} aria-label="My orders">
        <Icon name="receipt" size={18} className="text-brand-700" />
        <span className="hidden sm:inline">My orders</span>
      </Link>
      {user?.role === "owner" && (
        <Link href="/dashboard" className={item}>
          <Icon name="store" size={18} className="text-brand-700" />
          <span className="hidden sm:inline">My store</span>
        </Link>
      )}
      {user ? (
        <Link href="/account" className={item} title={user.email} aria-label="Account">
          <Icon name="user" size={18} className="text-brand-700" />
          <span className="hidden sm:inline">Account</span>
        </Link>
      ) : (
        <Link href="/login" className="spring flex h-10 items-center rounded-full bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
          Log in
        </Link>
      )}
    </nav>
  );
}
