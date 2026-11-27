"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type BookingRecord = {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  preferredDate: string;
  status: string;
  finalAmount: number;
  paymentStatus: string;
};

const statuses = ["all", "requested", "accepted", "in-progress", "completed", "rejected", "cancelled"];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/admin/bookings")
      .then((result) => { if (active) setBookings(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load bookings"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => filter === "all" ? bookings : bookings.filter((booking) => booking.status === filter), [bookings, filter]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-extrabold">All Bookings</h1><p className="mt-1 text-sm text-slate-500">Monitor repair requests across the platform.</p></div>
        <select aria-label="Filter bookings by status" value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          {statuses.map((status) => <option key={status} value={status}>{status === "all" ? "All statuses" : status.replace("-", " ")}</option>)}
        </select>
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading bookings...</p> : visible.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No bookings found</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Service / Customer</th><th className="px-5 py-4">Technician</th><th className="px-5 py-4">Preferred date</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Amount / payment</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((booking) => <tr key={booking._id}>
                  <td className="px-5 py-4"><p className="font-bold text-slate-900">{booking.serviceTitle}</p><p className="mt-1 text-xs text-slate-500">{booking.customerName} · {booking.customerEmail}</p></td>
                  <td className="px-5 py-4 text-slate-600">{booking.technicianName}<p className="mt-1 text-xs text-slate-500">{booking.technicianEmail}</p></td>
                  <td className="px-5 py-4 text-slate-600">{new Date(booking.preferredDate).toLocaleDateString(undefined, { timeZone: "UTC" })}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold capitalize">{booking.status.replace("-", " ")}</span></td>
                  <td className="px-5 py-4"><p className="font-bold">${booking.finalAmount}</p><p className="mt-1 text-xs capitalize text-slate-500">{booking.paymentStatus}</p></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
