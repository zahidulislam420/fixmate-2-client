export default function CustomerBookings() {
  return <div><h1 className="text-2xl font-extrabold">My Bookings</h1><Empty label="No repair requests yet" /></div>;
}
function Empty({ label }: { label: string }) { return <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">{label}</div>; }
