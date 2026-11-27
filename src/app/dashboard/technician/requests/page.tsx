"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type JobRequest = {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: string;
  basePrice: number;
  finalAmount: number;
  paymentStatus: string;
};

const statusStyles: Record<string, string> = {
  requested: "bg-amber-50 text-amber-800",
  accepted: "bg-blue-50 text-blue-800",
  rejected: "bg-red-50 text-red-800",
  "in-progress": "bg-indigo-50 text-indigo-800",
  completed: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-slate-100 text-slate-600",
};

export default function TechnicianRequestsPage() {
  const [requests, setRequests] = useState<JobRequest[]>([]);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [completionRequest, setCompletionRequest] = useState<JobRequest | null>(null);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/bookings/technician")
      .then((result) => { if (active) setRequests(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load repair requests"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function updateStatus(request: JobRequest, status: string) {
    if (status === "rejected" && !window.confirm(`Decline the repair request from ${request.customerName}?`)) return;
    const finalAmount = status === "completed" ? Number(amounts[request._id]) : undefined;
    if (status === "completed" && (!finalAmount || finalAmount <= 0)) {
      toast.error("Enter a final amount greater than zero");
      return;
    }
    setBusyId(request._id);
    try {
      await authorizedApiFetch(`/api/bookings/${request._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, ...(finalAmount ? { finalAmount } : {}) }),
      });
      setRequests((current) => current.map((item) => item._id === request._id ? {
        ...item,
        status,
        ...(finalAmount ? { finalAmount } : {}),
      } : item));
      toast.success(`Request ${status.replace("-", " ")}`);
      if (status === "completed") setCompletionRequest(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update request");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Job Requests</h1>
      <p className="mt-1 text-sm text-slate-500">Respond to repair requests and update the work status.</p>
      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">No repair requests yet</p><p className="mt-1 text-sm text-slate-500">Approved service listings will receive customer requests here.</p>
          <Link href="/dashboard/technician/add-service" className="button-secondary mt-4">Add a service</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <article key={request._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{request.serviceTitle}</p><h2 className="mt-1 text-lg font-extrabold">{request.customerName}</h2></div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[request.status] || "bg-slate-100 text-slate-700"}`}>{request.status.replace("-", " ")}</span>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <p><span className="font-bold text-slate-800">Email:</span> {request.customerEmail}</p>
                <p><span className="font-bold text-slate-800">Phone:</span> {request.customerPhone}</p>
                <p><span className="font-bold text-slate-800">Preferred date:</span> {new Date(request.preferredDate).toLocaleDateString(undefined, { timeZone: "UTC" })}</p>
                <p><span className="font-bold text-slate-800">Estimated price:</span> ${request.basePrice}</p>
                <p className="sm:col-span-2"><span className="font-bold text-slate-800">Address:</span> {request.address}</p>
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{request.problemDescription}</p>
              {request.status === "in-progress" && <button type="button" disabled={busyId === request._id} onClick={() => { setAmounts((current) => ({ ...current, [request._id]: current[request._id] ?? String(request.finalAmount || request.basePrice) })); setCompletionRequest(request); }} className="button-primary mt-4 h-10 px-4">Mark completed</button>}
              {request.status === "requested" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" disabled={busyId === request._id} onClick={() => void updateStatus(request, "accepted")} className="button-primary h-10 px-4">Accept request</button>
                  <button type="button" disabled={busyId === request._id} onClick={() => void updateStatus(request, "rejected")} className="h-10 rounded-lg border border-red-200 px-4 text-sm font-bold text-red-700 hover:bg-red-50">Decline</button>
                </div>
              )}
              {request.status === "accepted" && <button type="button" disabled={busyId === request._id} onClick={() => void updateStatus(request, "in-progress")} className="button-primary mt-4 h-10 px-4">{busyId === request._id ? "Updating..." : "Start work"}</button>}
              {request.status === "completed" && <p className="mt-4 text-sm font-bold text-emerald-800">Completed for ${request.finalAmount} · Payment: {request.paymentStatus}</p>}
            </article>
          ))}
        </div>
      )}
      {completionRequest && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="complete-job-title">
          <form onSubmit={(event) => { event.preventDefault(); void updateStatus(completionRequest, "completed"); }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="complete-job-title" className="text-xl font-extrabold">Complete repair</h2>
            <p className="mt-1 text-sm text-slate-500">{completionRequest.serviceTitle} for {completionRequest.customerName}</p>
            <label htmlFor="finalAmount" className="mt-5 block text-sm font-bold text-slate-800">Final amount ($)
              <input id="finalAmount" type="number" min="0.01" step="0.01" required value={amounts[completionRequest._id] ?? ""} onChange={(event) => setAmounts((current) => ({ ...current, [completionRequest._id]: event.target.value }))} className="mt-1 block h-11 w-full rounded-lg border border-slate-200 px-3 font-normal" />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" disabled={busyId === completionRequest._id} onClick={() => setCompletionRequest(null)} className="button-secondary h-10 px-4">Cancel</button>
              <button type="submit" disabled={busyId === completionRequest._id} className="button-primary h-10 px-4">{busyId === completionRequest._id ? "Saving..." : "Confirm completion"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
