import Link from "next/link";
import { CircleX } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="grid min-h-[75vh] place-items-center px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
        <CircleX size={54} className="mx-auto text-slate-400" />
        <p className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-500">Checkout cancelled</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950">No payment was taken</h1>
        <p className="mt-3 text-slate-600">Your repair booking is unchanged. You can return to your bookings and try again whenever you are ready.</p>
        <Link href="/dashboard/customer/bookings" className="button-primary mt-7">Try again</Link>
      </section>
    </main>
  );
}
