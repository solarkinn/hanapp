import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { logout } from "../auth-actions";
import { DeleteAccountForm } from "./delete-account-form";

export const metadata: Metadata = { title: "Account" };

async function Account() {
  const user = await requireUser();
  return (
    <>
      <div className="card space-y-1 p-5">
        <p className="text-lg font-semibold">{user.name || "No name"}</p>
        <p className="text-stone-600">{user.email}</p>
        <p className="text-sm text-stone-500">Role: {user.role === "owner" ? "Business owner" : "Customer"}</p>
        <div className="flex flex-wrap gap-2 pt-3">
          {user.role === "owner" && <Link href="/dashboard" className="btn-primary">Go to my store</Link>}
          <form action={logout}>
            <button className="btn-secondary">Log out</button>
          </form>
        </div>
      </div>

      <div className="card mt-6 border-red-200 p-5">
        <h2 className="font-semibold text-red-700">Delete account</h2>
        <p className="mt-1 text-sm text-stone-600">
          Permanently erases your account{user.role === "owner" ? ", your store, products, sales, and reports" : ""}.
          This cannot be undone.
        </p>
        <DeleteAccountForm />
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Your account</h1>
      <Suspense fallback={<div className="card h-40 animate-pulse" />}>
        <Account />
      </Suspense>
    </div>
  );
}
