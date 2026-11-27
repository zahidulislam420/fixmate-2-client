import { Wrench } from "lucide-react";
import Link from "next/link";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="FixMate home">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm">
        <Wrench size={21} strokeWidth={2.4} />
      </span>
      {!compact && (
        <span className="text-xl font-bold tracking-tight text-slate-950">
          Fix<span className="text-emerald-600">Mate</span>
        </span>
      )}
    </Link>
  );
}
