import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Role, Store } from "./types";

export type CurrentUser = { id: string; email: string; name: string; role: Role };

/** The signed-in user with their profile, or null for guests. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", data.user.id)
    .maybeSingle();
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profile?.name ?? "",
    role: (profile?.role as Role) ?? "customer",
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOwner(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "owner") redirect("/stores");
  return user;
}

/** The owner's store, or a redirect to store setup when they have none yet. */
export async function requireOwnerStore(): Promise<{ user: CurrentUser; store: Store }> {
  const user = await requireOwner();
  const supabase = await createClient();
  const { data: store } = await supabase.from("stores").select("*").eq("owner_id", user.id).maybeSingle();
  if (!store) redirect("/dashboard/setup");
  return { user, store: store as Store };
}
