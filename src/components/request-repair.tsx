"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";
import { authorizedApiFetch } from "@/lib/api";

export function RequestRepair({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  function beginRequest() {
    if (!session) {
      router.push(`/sign-in?returnUrl=${encodeURIComponent(`/services/${serviceId}`)}`);
      return;
    }
    const role = (session.user as typeof session.user & { role?: string }).role || "customer";
    if (role !== "customer") {
      toast.error("Only customers can request a repair");
      return;
    }
    setOpen(true);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      await authorizedApiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId,
          customerPhone: form.get("customerPhone"),
          address: form.get("address"),
          preferredDate: form.get("preferredDate"),
          problemDescription: form.get("problemDescription"),
        }),
      });
      toast.success("Repair request sent");
      setOpen(false);
      router.push("/dashboard/customer/bookings");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send request");
    } finally {
      setLoading(false);
    }
  }

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  return (
    <>
      <button type="button" disabled={isPending} onClick={beginRequest} className="button-primary mt-5 h-12 w-full">
        {isPending ? "Loading..." : "Request a repair"}
      </button>
      {open && session && (
        <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="request-title">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-bold text-emerald-700">New repair request</p><h2 id="request-title" className="mt-1 text-2xl font-extrabold">Tell us about the repair</h2></div>
              <button type="button" aria-label="Close form" onClick={() => setOpen(false)} className="text-2xl leading-none text-slate-400 hover:text-slate-700">×</button>
            </div>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div><label className="mb-1.5 block text-sm font-bold">Name</label><input readOnly value={session.user.name} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500" /></div>
              <div><label className="mb-1.5 block text-sm font-bold">Email</label><input readOnly value={session.user.email} className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500" /></div>
              <div><label htmlFor="customerPhone" className="mb-1.5 block text-sm font-bold">Phone</label><input id="customerPhone" name="customerPhone" type="tel" required className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="address" className="mb-1.5 block text-sm font-bold">Service address</label><input id="address" name="address" required className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="preferredDate" className="mb-1.5 block text-sm font-bold">Preferred date</label><input id="preferredDate" name="preferredDate" type="date" min={minDate} required className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="problemDescription" className="mb-1.5 block text-sm font-bold">Describe the problem</label><textarea id="problemDescription" name="problemDescription" required minLength={20} rows={4} className="w-full rounded-lg border border-slate-200 p-3 text-sm" placeholder="Please describe the issue in at least 20 characters" /></div>
              <button type="submit" disabled={loading} className="button-primary h-12 w-full">{loading ? "Sending request..." : "Send repair request"}</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
