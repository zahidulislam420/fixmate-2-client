"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatsCard } from "@/components/stats-card";
import { StatusBarChart } from "@/components/status-bar-chart";
import { authorizedApiFetch } from "@/lib/api";

type Overview = {
  totalServices: number;
  approvedServices: number;
  pendingRequests: number;
  statusCounts: Record<string, number>;
  totalEarnings: number;
};

export default function TechnicianOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/dashboard/technician/overview")
      .then((result) => { if (active) setOverview(result); })
      .catch((error: unknown) => { if (active) { setLoadError(true); toast.error(error instanceof Error ? error.message : "Could not load dashboard"); } });
    return () => { active = false; };
  }, []);

  if (!overview && loadError) return <div className="rounded-2xl border border-red-100 bg-white p-8 text-center"><p className="text-sm text-slate-600">Could not load your overview.</p><button type="button" onClick={() => window.location.reload()} className="button-secondary mt-4">Try again</button></div>;
  if (!overview) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading your overview...</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Technician Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Track your listings, job requests, and paid earnings.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Services" value={overview.totalServices} />
        <StatsCard label="Approved Services" value={overview.approvedServices} accent="blue" />
        <StatsCard label="Pending Requests" value={overview.pendingRequests} accent="amber" />
        <StatsCard label="Paid Earnings" value={`$${overview.totalEarnings.toFixed(2)}`} />
      </div>
      {overview.totalServices === 0 && overview.pendingRequests === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-bold text-slate-800">Your dashboard is ready</p>
          <p className="mt-1 text-sm text-slate-500">Add your first repair service to get started.</p>
          <Link href="/dashboard/technician/add-service" className="button-primary mt-4">Add a service</Link>
        </div>
      ) : (
        <div className="mt-6 max-w-2xl"><StatusBarChart title="Job pipeline" counts={overview.statusCounts} /></div>
      )}
    </div>
  );
}
