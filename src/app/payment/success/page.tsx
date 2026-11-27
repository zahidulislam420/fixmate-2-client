"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type PaymentResult = { amount: number; transactionId: string };

export default function PaymentSuccessPage() {
  const [payment, setPayment] = useState<PaymentResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    const verification = sessionId
      ? authorizedApiFetch(`/api/payments/verify/${encodeURIComponent(sessionId)}`) as Promise<PaymentResult>
      : Promise.reject(new Error("Checkout session is missing"));
    verification
      .then((result) => {
        if (active) {
          setPayment(result);
          toast.success("Payment confirmed");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          const message = cause instanceof Error ? cause.message : "Could not verify payment";
          setError(message);
          toast.error(message);
        }
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="grid min-h-[75vh] place-items-center px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg sm:p-10">
        {payment ? <>
          <CheckCircle2 size={54} className="mx-auto text-emerald-600" />
          <p className="mt-5 text-sm font-bold uppercase tracking-wide text-emerald-700">Payment successful</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Thank you for your payment</h1>
          <p className="mt-3 text-slate-600">Your payment of <strong>${payment.amount.toFixed(2)}</strong> has been verified.</p>
          <p className="mt-4 break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-500">Transaction ID: {payment.transactionId}</p>
          <Link href="/dashboard/customer/bookings" className="button-primary mt-7">Back to My Bookings</Link>
        </> : error ? <>
          <h1 className="text-2xl font-extrabold text-slate-950">Payment could not be verified</h1>
          <p className="mt-3 text-sm text-slate-600">{error}</p>
          <Link href="/dashboard/customer/bookings" className="button-primary mt-7">Return to My Bookings</Link>
        </> : <>
          <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <h1 className="mt-5 text-xl font-extrabold text-slate-950">Verifying your payment...</h1>
        </>}
      </section>
    </main>
  );
}
