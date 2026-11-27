import Link from "next/link";
import { ArrowRight, Laptop, ShieldCheck, Smartphone, Tv, Wind, WashingMachine, Zap } from "lucide-react";
import { ServiceCard, type Service } from "@/components/service-card";

const categories = [
  { name: "Smartphone", icon: Smartphone },
  { name: "Laptop & PC", icon: Laptop },
  { name: "AC", icon: Wind },
  { name: "Refrigerator", icon: Zap },
  { name: "TV", icon: Tv },
  { name: "Washing Machine", icon: WashingMachine },
  { name: "Electrical", icon: Zap },
];

export default async function HomePage() {
  let featuredServices: Service[] = [];
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/services?page=1&limit=6&sort=newest`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      featuredServices = data.services || [];
    }
  } catch {
    featuredServices = [];
  }

  return (
    <>
      <section className="overflow-hidden bg-[linear-gradient(135deg,#ecfdf5_0%,#ffffff_60%,#eff6ff_100%)]">
        <div className="mx-auto grid min-h-[540px] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
          <div>
            <span className="inline-flex rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm">
              Trusted repair professionals
            </span>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Broken device? Get it fixed by <span className="text-emerald-600">verified technicians.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Request a trusted repair, track every stage, and pay securely only after the work is complete.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services" className="button-primary h-12 px-6">
                Browse repair services <ArrowRight size={18} />
              </Link>
              <Link href="/about" className="button-secondary h-12 px-6">How it works</Link>
            </div>
          </div>

          <div className="relative mx-auto grid h-[380px] w-full max-w-md place-items-center">
            <div className="absolute h-72 w-72 rounded-full bg-emerald-200/60 blur-3xl" />
            <div className="relative w-full rounded-[32px] border border-white bg-white/80 p-5 shadow-[0_30px_80px_rgba(15,23,42,.15)] backdrop-blur">
              <div className="rounded-2xl bg-slate-950 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">Repair status</span>
                  <ShieldCheck className="text-emerald-400" size={22} />
                </div>
                <p className="mt-8 text-2xl font-bold">iPhone Screen Replacement</p>
                <div className="mt-6 h-2 rounded-full bg-slate-700"><div className="h-full w-3/4 rounded-full bg-emerald-400" /></div>
                <div className="mt-3 flex justify-between text-sm"><span>In progress</span><span className="text-emerald-400">75%</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:grid-cols-4 sm:px-6 lg:px-8">
          {[["2,500+", "Jobs completed"], ["150+", "Verified technicians"], ["7", "Repair categories"], ["4.9/5", "Customer rating"]].map(([value, label]) => (
            <div key={label}><p className="text-2xl font-extrabold text-slate-950">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[.2em] text-emerald-700">Featured repairs</p>
              <h2 className="mt-2 section-heading">Latest approved services</h2>
            </div>
            <Link href="/services" className="button-secondary hidden sm:inline-flex">View all services</Link>
          </div>
          {featuredServices.length ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => <ServiceCard key={service._id} service={service} />)}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center">
              <p className="font-bold text-slate-800">Services are being prepared</p>
              <p className="mt-2 text-sm text-slate-500">Check back shortly or browse all categories.</p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-slate-50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-sm font-bold uppercase tracking-[.2em] text-emerald-700">Popular services</p><h2 className="mt-2 section-heading">Explore repair categories</h2></div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link key={category.name} href={`/services?category=${encodeURIComponent(category.name)}`} className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white"><Icon size={23} /></span>
                  <span className="mt-4 text-sm font-bold text-slate-800">{category.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
