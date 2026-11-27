"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type Payment = {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  technicianName: string;
  amount: number;
  currency: string;
  transactionId: string;
  paidAt: string;
  paymentStatus: string;
};

export default function CustomerPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/payments/my")
      .then((result) => { if (active) setPayments(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load payment history"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Payment History</h1>
      <p className="mt-1 text-sm text-slate-500">Your completed repair payments and transaction references.</p>
      <div className="mt-6 max-w-sm rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
        <p className="text-sm font-bold text-emerald-800">Total paid</p><p className="mt-1 text-3xl font-extrabold text-emerald-950">${total.toFixed(2)}</p>
      </div>
      {loading ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading payments...</div> : payments.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><p className="text-sm text-slate-500">No payments yet</p><Link href="/dashboard/customer/bookings" className="button-secondary mt-4">View my bookings</Link></div> : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <article key={payment._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-extrabold text-slate-900">{payment.serviceTitle}</p><p className="mt-1 text-sm text-slate-500">Technician: {payment.technicianName} · {new Date(payment.paidAt).toLocaleDateString()}</p><p className="mt-1 font-mono text-xs text-slate-400">Transaction: {payment.transactionId}</p></div>
              <div className="text-left sm:text-right"><p className="text-xl font-extrabold">${payment.amount.toFixed(2)} <span className="text-xs uppercase text-slate-500">{payment.currency}</span></p><span className="text-xs font-bold capitalize text-emerald-700">{payment.paymentStatus}</span></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
