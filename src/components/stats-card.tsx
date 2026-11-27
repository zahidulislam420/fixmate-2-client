export function StatsCard({ label, value, accent = "emerald" }: { label: string; value: number | string; accent?: "emerald" | "blue" | "amber" }) {
  const styles = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <div className={`mt-4 grid h-12 w-12 place-items-center rounded-xl text-xl font-extrabold ${styles[accent]}`}>{value}</div>
    </div>
  );
}
