"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    const result = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setLoading(false);

    if (result.error) {
      toast.error(result.error.message || "Invalid email or password");
      return;
    }

    toast.success("Signed in successfully");
    const returnUrl = searchParams.get("returnUrl");
    if (returnUrl?.startsWith("/")) {
      router.push(returnUrl);
      return;
    }

    const session = await authClient.getSession();
    const currentUser = session.data?.user as ({ role?: string } | null) | undefined;
    const role = currentUser?.role || "customer";
    router.push(`/dashboard/${role}`);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold text-emerald-700">Welcome back</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Sign in</h1>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div><label htmlFor="email" className="mb-2 block text-sm font-bold">Email</label><input id="email" name="email" type="email" required className="h-12 w-full rounded-lg border border-slate-200 px-4 text-sm outline-none focus:border-emerald-500" /></div>
          <div><label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label><input id="password" name="password" type="password" required className="h-12 w-full rounded-lg border border-slate-200 px-4 text-sm outline-none focus:border-emerald-500" /></div>
          <button type="submit" disabled={loading} className="button-primary h-12 w-full">{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">New to FixMate? <Link href="/sign-up" className="font-bold text-emerald-700">Create account</Link></p>
      </div>
    </div>
  );
}
