import { StatsCard } from "@/components/stats-card";

export default function TechnicianOverview() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Technician Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><StatsCard label="Total Services" value={0} /><StatsCard label="Approved Services" value={0} accent="blue" /><StatsCard label="Pending Requests" value={0} accent="amber" /></div>
    </div>
  );
}
