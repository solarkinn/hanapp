import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export async function SiteNav() {
  const user = await getCurrentUser().catch(() => null);
  return (
    <nav className="flex items-center gap-1 text-sm">
      <Link href="/stores" className="btn-ghost px-3 py-2">
        Find stores
      </Link>
      {user?.role === "owner" && (
        <Link href="/dashboard" className="btn-ghost px-3 py-2">
          My store
        </Link>
      )}
      {user ? (
        <Link href="/account" className="btn-secondary px-3 py-2" title={user.email}>
          Account
        </Link>
      ) : (
        <Link href="/login" className="btn-primary px-3 py-2">
          Log in
        </Link>
      )}
    </nav>
  );
}
