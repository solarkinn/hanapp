import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Sign up" };

async function Form({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { role } = await searchParams;
  return <SignupForm initialRole={role === "owner" ? "owner" : "customer"} />;
}

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1 mb-6 text-stone-600">Customers can also browse and chat without an account.</p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
