import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Store } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getStore(id: string): Promise<Store> {
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return data as Store;
}
