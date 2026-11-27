"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type Booking = {
  _id: string;
  serviceTitle: string;
  serviceImage: string;
  category: string;
  technicianName: string;
  preferredDate: string;
  address: string;
  problemDescription: string;
  status: string;
  statusHistory?: Array<{ status: string; changedAt: string }>;
  finalAmount: number;
  paymentStatus: string;
};

const progressSteps = [
  { status: "requested", label: "Requested" },
  { status: "accepted", label: "Accepted" },
  { status: "in-progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
  { status: "paid", label: "Paid" },
];

const statusStyles: Record<string, string> = {
  requested: "bg-amber-50 text-amber-800",
  accepted: "bg-blue-50 text-blue-800",
  rejected: "bg-red-50 text-red-800",
  "in-progress": "bg-indigo-50 text-indigo-800",
  completed: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-slate-100 text-slate-600",
};

export default function CustomerBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      setBookings(await authorizedApiFetch("/api/bookings/my"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    const sessionId = params.get("session_id");
    if (payment === "cancelled") {
      toast.info("Payment was cancelled. You can try again when ready.");
      window.history.replaceState({}, "", window.location.pathname);
    }

    const confirmedPayment = payment === "success" && sessionId
      ? authorizedApiFetch(`/api/payments/verify/${encodeURIComponent(sessionId)}`)
          .then(() => { toast.success("Payment confirmed"); })
      : Promise.resolve();
    confirmedPayment
      .then(() => authorizedApiFetch("/api/bookings/my"))
      .then((result) => { if (active) setBookings(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : payment === "success" ? "Could not verify payment" : "Could not load bookings"); })
      .finally(() => {
        if (active) {
          setLoading(false);
          if (payment === "success") window.history.replaceState({}, "", window.location.pathname);
        }
      });
    return () => { active = false; };
  }, []);

  async function cancelBooking(id: string) {
    if (!window.confirm("Cancel this repair request? This cannot be undone.")) return;
    try {
      await authorizedApiFetch(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      toast.success("Repair request cancelled");
      await loadBookings();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel booking");
    }
  }

  async function payForBooking(id: string) {
    setPayingId(id);
    try {
      const result = await authorizedApiFetch("/api/payments/checkout-session", {
        method: "POST",
        body: JSON.stringify({ bookingId: id }),
      }) as { url?: string };
      if (!result.url) throw new Error("Stripe did not return a Checkout URL");
      window.location.assign(result.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start payment");
      setPayingId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">My Bookings</h1>
      <p className="mt-1 text-sm text-slate-500">Track your repair requests and their progress.</p>
      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-bold text-slate-800">No repair requests yet</p><p className="mt-1 text-sm text-slate-500">Browse services to find a repair specialist.</p>
          <Link href="/services" className="button-primary mt-4">Browse services</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((booking) => {
            const statusHistory = booking.statusHistory ?? [];
            const recordedIndex = statusHistory.reduce(
              (highest, event) => Math.max(highest, progressSteps.findIndex((step) => step.status === event.status)),
              -1,
            );
            const statusIndex = progressSteps.findIndex((step) => step.status === booking.status);
            const fallbackIndex = statusIndex >= 0
              ? statusIndex
              : booking.status === "rejected" || booking.status === "cancelled" ? 0 : -1;
            const currentIndex = booking.paymentStatus === "paid"
              ? progressSteps.length - 1
              : Math.max(recordedIndex, fallbackIndex);
            const terminalStatus = booking.status === "rejected" || booking.status === "cancelled";
            return (
            <article key={booking._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-5 p-5 sm:flex-row">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-44">
                  <Image src={booking.serviceImage} alt={booking.serviceTitle} fill sizes="176px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{booking.category}</p><h2 className="mt-1 text-lg font-extrabold">{booking.serviceTitle}</h2></div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[booking.status] || "bg-slate-100 text-slate-700"}`}>{booking.status.replace("-", " ")}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <p><span className="font-bold text-slate-800">Technician:</span> {booking.technicianName}</p>
                    <p><span className="font-bold text-slate-800">Preferred date:</span> {new Date(booking.preferredDate).toLocaleDateString(undefined, { timeZone: "UTC" })}</p>
                    <p><span className="font-bold text-slate-800">Estimated amount:</span> ${booking.finalAmount}</p>
                    <p><span className="font-bold text-slate-800">Payment:</span> <span className="capitalize">{booking.paymentStatus}</span></p>
                    <p className="sm:col-span-2"><span className="font-bold text-slate-800">Address:</span> {booking.address}</p>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-500">{booking.problemDescription}</p>
                  <section aria-label={`Progress for ${booking.serviceTitle}`} className="mt-5 rounded-xl bg-slate-50 p-4">
                    <h3 className="text-sm font-bold text-slate-800">Repair progress</h3>
                    <ol className="mt-4 grid gap-3 sm:grid-cols-5">
                      {progressSteps.map((step, index) => {
                        const reached = index <= currentIndex;
                        const event = statusHistory.find((entry) => entry.status === step.status);
                        const eventDate = event ? new Date(event.changedAt) : null;
                        return (
                          <li key={step.status} aria-current={index === currentIndex && !terminalStatus ? "step" : undefined} className="flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
                            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${reached ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white text-slate-400"}`}>
                              {reached ? "✓" : index + 1}
                            </span>
                            <div>
                              <p className={`text-xs font-bold ${reached ? "text-slate-800" : "text-slate-400"}`}>{step.label}</p>
                              {eventDate && Number.isFinite(eventDate.getTime()) && (
                                <time dateTime={eventDate.toISOString()} className="mt-1 block text-[11px] text-slate-500">
                                  {eventDate.toLocaleDateString()}
                                </time>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                    {terminalStatus && (
                      <p className="mt-3 text-xs font-semibold text-slate-600">
                        {booking.status === "rejected" ? "The technician declined this request." : "This request was cancelled."}
                      </p>
                    )}
                    {statusHistory.length === 0 && (
                      <p className="mt-3 text-xs text-slate-500">Timeline dates are available for updates recorded from now on.</p>
                    )}
                  </section>
                  {booking.status === "requested" && <button type="button" onClick={() => void cancelBooking(booking._id)} className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50">Cancel request</button>}
                  {booking.status === "completed" && booking.paymentStatus !== "paid" && <button type="button" disabled={payingId === booking._id} onClick={() => void payForBooking(booking._id)} className="button-primary mt-4 h-10 px-4">{payingId === booking._id ? "Opening secure checkout..." : `Pay $${booking.finalAmount}`}</button>}
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
