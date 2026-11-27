"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type PaymentRecord = {
  _id: string;
  transactionId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  amount: number;
  currency: string;
  paidAt: string;
  paymentStatus: string;
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/admin/payments")
      .then((result) => { if (active) setPayments(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load transactions"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const total = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Transactions</h1>
      <p className="mt-1 text-sm text-slate-500">Verified payments recorded for completed services.</p>
      <div className="mt-6 grid max-w-sm gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
        <p className="text-sm font-bold text-emerald-800">Recorded revenue</p><p className="text-3xl font-extrabold text-emerald-950">${total.toFixed(2)}</p>
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading transactions...</p> : payments.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No transactions recorded yet</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Transaction</th><th className="px-5 py-4">Service / customer</th><th className="px-5 py-4">Technician</th><th className="px-5 py-4">Paid at</th><th className="px-5 py-4">Amount</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => <tr key={payment._id}>
                  <td className="px-5 py-4"><p className="font-mono text-xs font-bold text-slate-800">{payment.transactionId}</p><span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold capitalize text-emerald-800">{payment.paymentStatus}</span></td>
                  <td className="px-5 py-4"><p className="font-bold">{payment.serviceTitle}</p><p className="mt-1 text-xs text-slate-500">{payment.customerName} · {payment.customerEmail}</p></td>
                  <td className="px-5 py-4 text-slate-600">{payment.technicianName}</td>
                  <td className="px-5 py-4 text-slate-600">{new Date(payment.paidAt).toLocaleString()}</td>
                  <td className="px-5 py-4 font-extrabold">${payment.amount.toFixed(2)} <span className="text-xs uppercase text-slate-500">{payment.currency}</span></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
