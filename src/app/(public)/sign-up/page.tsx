"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";

type Role = "customer" | "technician";

export default function SignUpPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("customer");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const nextErrors: Record<string, string> = {};

    if (!name) nextErrors.name = "Full name is required";
    if (!email) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email";
    if (password.length < 6) nextErrors.password = "Password must be at least 6 characters";
    else if (!/[A-Z]/.test(password)) nextErrors.password = "Add at least one uppercase letter";
    else if (!/[a-z]/.test(password)) nextErrors.password = "Add at least one lowercase letter";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    const safeRole: Role = role === "technician" ? "technician" : "customer";
    const result = await authClient.signUp.email({
      name,
      email,
      password,
      role: safeRole,
    } as Parameters<typeof authClient.signUp.email>[0] & { role: Role });
    setLoading(false);

    if (result.error) {
      toast.error(result.error.message || "Could not create account");
      return;
    }

    toast.success("Account created successfully");
    router.push(`/dashboard/${safeRole}`);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold text-emerald-700">Join FixMate</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Create an account</h1>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <Field id="name" label="Full Name" error={errors.name} />
          <Field id="email" label="Email" type="email" error={errors.email} />
          <Field id="password" label="Password" type="password" error={errors.password} />
          <fieldset>
            <legend className="mb-2 text-sm font-bold">I am joining as</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["customer", "technician"] as Role[]).map((option) => (
                <label key={option} className={`cursor-pointer rounded-xl border p-4 text-sm font-bold capitalize ${role === option ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600"}`}>
                  <input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} className="mr-2 accent-emerald-600" />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" disabled={loading} className="button-primary h-12 w-full">{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Already have an account? <Link href="/sign-in" className="font-bold text-emerald-700">Sign in</Link></p>
      </div>
    </div>
  );
}

function Field({ id, label, type = "text", error }: { id: string; label: string; type?: string; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        className={`h-12 w-full rounded-lg border px-4 text-sm outline-none ${error ? "border-red-400" : "border-slate-200 focus:border-emerald-500"}`}
      />
      {error && <p className="mt-1.5 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
