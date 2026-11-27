"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatsCard } from "@/components/stats-card";
import { StatusBarChart } from "@/components/status-bar-chart";
import { authorizedApiFetch } from "@/lib/api";

type Overview = {
  totalRequests: number;
  activeJobs: number;
  completedJobs: number;
  statusCounts: Record<string, number>;
};

export default function CustomerOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/dashboard/customer/overview")
      .then((result) => { if (active) setOverview(result); })
      .catch((error: unknown) => { if (active) { setLoadError(true); toast.error(error instanceof Error ? error.message : "Could not load dashboard"); } });
    return () => { active = false; };
  }, []);

  if (!overview && loadError) return <div className="rounded-2xl border border-red-100 bg-white p-8 text-center"><p className="text-sm text-slate-600">Could not load your overview.</p><button type="button" onClick={() => window.location.reload()} className="button-secondary mt-4">Try again</button></div>;
  if (!overview) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading your overview...</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Customer Overview</h1>
      <p className="mt-1 text-sm text-slate-500">A quick look at your repair requests.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatsCard label="Total Requests" value={overview.totalRequests} />
        <StatsCard label="Active Jobs" value={overview.activeJobs} accent="blue" />
        <StatsCard label="Completed Jobs" value={overview.completedJobs} accent="amber" />
      </div>
      {overview.totalRequests === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-bold text-slate-800">No repair requests yet</p>
          <p className="mt-1 text-sm text-slate-500">Browse approved services and find a technician.</p>
          <Link href="/services" className="button-primary mt-4">Browse services</Link>
        </div>
      ) : (
        <div className="mt-6 max-w-2xl"><StatusBarChart title="Request status" counts={overview.statusCounts} /></div>
      )}
    </div>
  );
}
