export function StatsCard({ label, value, accent = "emerald" }: { label: string; value: number | string; accent?: "emerald" | "blue" | "amber" }) {
  const styles = {
    emerald: "bg-emerald-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-extrabold text-slate-950">{value}</p>
      <div className={`mt-4 h-1 w-10 rounded-full ${styles[accent]}`} />
    </div>
  );
}
