"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "./form-message";

/**
 * useActionState wired through onSubmit, so React doesn't reset the form's
 * fields when the server returns a validation error.
 */
export function useFormAction(action: (prev: FormState, formData: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, null);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(e.currentTarget, submitter);
    startTransition(() => dispatch(formData));
  }
  return { state, pending, onSubmit };
}
