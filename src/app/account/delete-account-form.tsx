"use client";

import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { deleteAccount } from "../auth-actions";

export function DeleteAccountForm() {
  const { state, pending, onSubmit } = useFormAction(deleteAccount);
  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3">
      <div>
        <label className="label" htmlFor="confirm">Type DELETE to confirm</label>
        <input className="input" id="confirm" name="confirm" autoComplete="off" required />
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-danger" pendingText="Deleting…">Delete my account</SubmitButton>
    </form>
  );
}
