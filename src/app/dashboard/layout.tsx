"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Wrench, PlusCircle, ListChecks, CalendarCheck, CreditCard,
  Users, ShieldCheck, ReceiptText, UserRound, Menu, ArrowLeft, LogOut,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { authClient } from "@/lib/auth";

const menus = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/payments", label: "Payment History", icon: CreditCard },
  ],
  technician: [
    { href: "/dashboard/technician", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/technician/add-service", label: "Add Service", icon: PlusCircle },
    { href: "/dashboard/technician/my-services", label: "My Services", icon: Wrench },
    { href: "/dashboard/technician/requests", label: "Job Requests", icon: ListChecks },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/services", label: "Service Approval", icon: ShieldCheck },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
  ],
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace(`/sign-in?returnUrl=${encodeURIComponent(pathname)}`);
  }, [isPending, session, pathname, router]);

  if (isPending) return <div className="grid min-h-screen place-items-center"><span className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" /></div>;
  if (!session) return null;

  const role = ((session.user as { role?: "customer" | "technician" | "admin" }).role || "customer");
  const allowedPrefix = `/dashboard/${role}`;
  if (!pathname.startsWith(allowedPrefix) && pathname !== "/dashboard/profile") router.replace(allowedPrefix);

  const items = [
    ...(menus[role] || menus.customer),
    { href: "/dashboard/profile", label: "Update Profile", icon: UserRound },
  ];

  async function signOut() {
    await authClient.signOut();
    router.replace("/");
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {open && <button aria-label="Close sidebar" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center px-6"><BrandLogo /></div>
        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold ${active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-50"}`}>
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <button type="button" onClick={signOut} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-bold text-slate-600 hover:bg-red-50 hover:text-red-700"><LogOut size={18} /> Sign Out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 lg:hidden"><Menu size={20} /></button>
          <Link href="/" className="button-secondary hidden sm:inline-flex"><ArrowLeft size={16} /> Back to Home</Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right"><p className="text-sm font-extrabold text-slate-900">{session.user.name}</p><p className="text-xs capitalize text-slate-500">{role}</p></div>
            <div
              aria-label={session.user.image ? `${session.user.name}'s profile photo` : undefined}
              className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-emerald-100 bg-cover bg-center text-sm font-extrabold text-emerald-800"
              style={session.user.image ? { backgroundImage: `url("${session.user.image}")` } : undefined}
            >
              {!session.user.image && session.user.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
