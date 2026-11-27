"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "./brand-logo";
import { authClient } from "@/lib/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "How It Works" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const role = ((session?.user as { role?: string } | undefined)?.role || "customer");
  const dashboardUrl = `/dashboard/${["customer", "technician", "admin"].includes(role) ? role : "customer"}`;

  async function signOut() {
    try {
      await authClient.signOut();
      toast.success("Signed out");
      setAccountOpen(false);
      setOpen(false);
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out");
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  active ? "text-emerald-700" : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isPending && !session && <>
            <Link href="/sign-in" className="button-secondary">Sign In</Link>
            <Link href="/sign-up" className="button-primary">Sign Up</Link>
          </>}
          {session && <div className="relative">
            <button type="button" onClick={() => setAccountOpen((value) => !value)} aria-expanded={accountOpen} aria-label="Open account menu" className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 hover:bg-slate-50">
              <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-emerald-100 bg-cover bg-center text-sm font-extrabold text-emerald-800" style={session.user.image ? { backgroundImage: `url("${session.user.image}")` } : undefined}>
                {!session.user.image && session.user.name?.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-28 truncate text-sm font-bold text-slate-800">{session.user.name}</span><ChevronDown size={16} className="text-slate-500" />
            </button>
            {accountOpen && <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2"><p className="truncate text-sm font-extrabold text-slate-900">{session.user.name}</p><p className="truncate text-xs text-slate-500">{session.user.email}</p><span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold capitalize text-emerald-800">{role}</span></div>
              <Link href={dashboardUrl} onClick={() => setAccountOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><LayoutDashboard size={16} /> Dashboard</Link>
              <Link href="/dashboard/profile" onClick={() => setAccountOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><UserRound size={16} /> Update Profile</Link>
              <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50"><LogOut size={16} /> Sign Out</button>
            </div>}
          </div>}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 bg-white px-4 py-4 md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            {!isPending && !session && <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <Link href="/sign-in" onClick={() => setOpen(false)} className="button-secondary justify-center">Sign In</Link>
              <Link href="/sign-up" onClick={() => setOpen(false)} className="button-primary justify-center">Sign Up</Link>
            </div>}
            {session && <div className="mt-3 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 px-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-100 bg-cover bg-center text-sm font-extrabold text-emerald-800" style={session.user.image ? { backgroundImage: `url("${session.user.image}")` } : undefined}>
                  {!session.user.image && session.user.name?.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0"><p className="truncate text-sm font-extrabold text-slate-900">{session.user.name}</p><p className="text-xs capitalize text-emerald-700">{role}</p></div>
              </div>
              <Link href={dashboardUrl} onClick={() => setOpen(false)} className="mt-2 flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><LayoutDashboard size={16} /> Dashboard</Link>
              <Link href="/dashboard/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><UserRound size={16} /> Update Profile</Link>
              <button type="button" onClick={() => void signOut()} className="flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-semibold text-red-700 hover:bg-red-50"><LogOut size={16} /> Sign Out</button>
            </div>}
          </div>
        </nav>
      )}
    </header>
  );
}
