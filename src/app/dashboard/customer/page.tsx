import { StatsCard } from "@/components/stats-card";

export default function CustomerOverview() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Customer Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><StatsCard label="Total Requests" value={0} /><StatsCard label="Active Jobs" value={0} accent="blue" /><StatsCard label="Completed Jobs" value={0} accent="amber" /></div>
    </div>
  );
}
