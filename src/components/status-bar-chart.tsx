const statusColors: Record<string, string> = {
  requested: "bg-sky-500",
  accepted: "bg-indigo-500",
  "in-progress": "bg-amber-500",
  completed: "bg-emerald-500",
  rejected: "bg-rose-500",
  cancelled: "bg-slate-400",
  pending: "bg-amber-500",
  approved: "bg-emerald-500",
};

export function StatusBarChart({
  title,
  counts,
}: {
  title: string;
  counts: Record<string, number>;
}) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-extrabold text-slate-900">{title}</h2>
        <span className="text-sm font-bold text-slate-500">{total} total</span>
      </div>
      {total === 0 ? <p className="mt-6 text-sm text-slate-500">No activity to chart yet.</p> : (
        <div className="mt-5 space-y-4">
          {Object.entries(counts).map(([status, count]) => (
            <div key={status}>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="font-semibold capitalize text-slate-600">{status.replace("-", " ")}</span>
                <span className="font-bold text-slate-800">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full transition-all ${statusColors[status] || "bg-emerald-500"}`} style={{ width: `${count === 0 ? 0 : Math.max(5, (count / total) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
