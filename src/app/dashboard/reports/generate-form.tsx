"use client";

import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { useFormAction } from "@/components/use-form-action";
import { generateReport } from "../actions";

export function GenerateReportForm({ defaultDate, today }: { defaultDate: string; today: string }) {
  const { state, pending, onSubmit } = useFormAction(generateReport);
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="label" htmlFor="date">Report date</label>
        <input id="date" name="date" type="date" className="input" defaultValue={defaultDate} max={today} required />
      </div>
      <SubmitButton pending={pending} className="btn-primary w-full py-3" pendingText="Generating report…">
        Generate report
      </SubmitButton>
      <FormMessage state={state} />
      {state?.reportId && (
        <a href={`/api/reports/${state.reportId}/pdf`} target="_blank" rel="noreferrer" className="btn-secondary w-full">
          Download PDF
        </a>
      )}
    </form>
  );
}
