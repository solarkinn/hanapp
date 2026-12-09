"use client";

import Link from "next/link";
import { useState } from "react";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { signup } from "../auth-actions";

const ROLES = [
  { value: "customer", title: "Customer", body: "Ask stores about stock." },
  { value: "owner", title: "Business owner", body: "Manage my store's inventory." },
] as const;

export function SignupForm({ initialRole }: { initialRole: "customer" | "owner" }) {
  const { state, pending, onSubmit } = useFormAction(signup);
  const [role, setRole] = useState(initialRole);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <fieldset>
        <legend className="label">I am a…</legend>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-xl border p-3 transition ${
                role === r.value ? "border-brand-600 bg-brand-50 ring-2 ring-brand-100" : "border-stone-300 bg-white"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="block font-semibold">{r.title}</span>
              <span className="block text-xs text-stone-600">{r.body}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="name">{role === "owner" ? "Your name" : "Name"}</label>
        <input className="input" id="name" name="name" autoComplete="name" required maxLength={80} />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <p className="hint">At least 8 characters.</p>
      </div>
      <label className="flex items-start gap-2 text-sm text-stone-700">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-brand-700" />
        <span>
          I agree to the{" "}
          <Link href="/privacy" target="_blank" className="font-semibold text-brand-700 hover:underline">privacy notice</Link>{" "}
          (Data Privacy Act of 2012).
        </span>
      </label>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-primary w-full" pendingText="Creating account…">Create account</SubmitButton>
      <p className="text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link>
      </p>
    </form>
  );
}
