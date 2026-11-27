import { StatsCard } from "@/components/stats-card";

export default function AdminOverview() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Admin Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><StatsCard label="Total Users" value={0} /><StatsCard label="Total Technicians" value={0} accent="blue" /><StatsCard label="Pending Services" value={0} accent="amber" /></div>
    </div>
  );
}
