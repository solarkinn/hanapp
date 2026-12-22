"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/form-message";
import { MEDIA_BUCKET } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

const SignupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
  role: z.enum(["customer", "owner"]),
  consent: z.literal("on", { error: "Please agree to the privacy notice" }),
});

function safeNext(value: FormDataEntryValue | null): string | null {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SignupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password, role } = parsed.data;

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role }, emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { error: error.message };
  if (!data.session) {
    return { message: "Check your email to confirm your account, then log in." };
  }
  redirect(role === "owner" ? "/dashboard" : "/stores");
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password" };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message === "Invalid login credentials" ? "Wrong email or password" : error.message };

  const next = safeNext(formData.get("next"));
  if (next) redirect(next);
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  redirect(profile?.role === "owner" ? "/dashboard" : "/stores");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function deleteAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("confirm") !== "DELETE") return { error: 'Type DELETE to confirm' };
  const supabase = await createClient();
  // Deleting the account removes database rows but not files, so clear the store's images first.
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Log in again to delete your account" };
  const { data: store } = await supabase.from("stores").select("id").eq("owner_id", auth.user.id).maybeSingle();
  if (store) {
    const bucket = supabase.storage.from(MEDIA_BUCKET);
    const { data: files } = await bucket.list(store.id);
    if (files?.length) {
      const { error } = await bucket.remove(files.map((f) => `${store.id}/${f.name}`));
      if (error) return { error: "Couldn't delete your store photos. Please try again." };
    }
  }
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: error.message };
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}
