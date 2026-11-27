import Link from "next/link";
import { Wrench } from "lucide-react";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 text-center">
      <div>
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-emerald-50 text-emerald-700"><Wrench size={38} /></span>
        <p className="mt-6 text-sm font-bold text-emerald-700">Error 404</p>
        <h1 className="mt-2 text-4xl font-extrabold text-slate-950">This page needs a repair</h1>
        <p className="mt-4 text-slate-600">The page you requested does not exist or may have moved.</p>
        <Link href="/" className="button-primary mt-7">Back to Home</Link>
      </div>
    </div>
  );
}
