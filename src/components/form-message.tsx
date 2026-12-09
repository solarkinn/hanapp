export type FormState = { error?: string; message?: string; reportId?: string } | null;

export function FormMessage({ state }: { state: FormState }) {
  if (!state?.error && !state?.message) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`rounded-xl px-3 py-2 text-sm ${state.error ? "bg-red-50 text-red-700" : "bg-brand-50 text-brand-800"}`}
    >
      {state.error ?? state.message}
    </p>
  );
}
