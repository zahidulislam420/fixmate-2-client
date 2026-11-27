"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatsCard } from "@/components/stats-card";
import { StatusBarChart } from "@/components/status-bar-chart";
import { authorizedApiFetch } from "@/lib/api";

type Overview = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
  approvedServices: number;
  bookingStatusCounts: Record<string, number>;
  serviceStatusCounts: Record<string, number>;
  totalRevenue: number;
};

export default function AdminOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/dashboard/admin/overview")
      .then((result) => { if (active) setOverview(result); })
      .catch((error: unknown) => { if (active) { setLoadError(true); toast.error(error instanceof Error ? error.message : "Could not load dashboard"); } });
    return () => { active = false; };
  }, []);

  if (!overview && loadError) return <div className="rounded-2xl border border-red-100 bg-white p-8 text-center"><p className="text-sm text-slate-600">Could not load admin overview.</p><button type="button" onClick={() => window.location.reload()} className="button-secondary mt-4">Try again</button></div>;
  if (!overview) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading admin overview...</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Admin Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Platform activity and moderation at a glance.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatsCard label="Total Users" value={overview.totalUsers} />
        <StatsCard label="Technicians" value={overview.totalTechnicians} accent="blue" />
        <StatsCard label="Pending Services" value={overview.pendingServices} accent="amber" />
        <StatsCard label="Approved Services" value={overview.approvedServices} />
        <StatsCard label="Paid Revenue" value={`$${overview.totalRevenue.toFixed(2)}`} accent="blue" />
      </div>
      {overview.totalUsers === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-bold text-slate-800">No platform activity yet</p>
          <p className="mt-1 text-sm text-slate-500">New user registrations, services, and bookings will appear here.</p>
          <Link href="/dashboard/admin/users" className="button-secondary mt-4">Manage users</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          <StatusBarChart title="Booking status" counts={overview.bookingStatusCounts} />
          <StatusBarChart title="Service approvals" counts={overview.serviceStatusCounts} />
        </div>
      )}
    </div>
  );
}
