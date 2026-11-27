import { ServiceCard, type Service } from "@/components/service-card";
import Link from "next/link";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; serviceMode?: string; sort?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["search", "category", "serviceMode", "sort", "page"] as const) {
    if (params[key]) query.set(key, params[key]!);
  }

  let services: Service[] = [];
  let totalPages = 1;
  let page = Number(params.page || 1);
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/services?${query}`, { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      services = data.services || [];
      totalPages = data.totalPages || 1;
      page = data.page || page;
    }
  } catch {
    services = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-[.2em] text-emerald-700">Repair marketplace</p>
      <h1 className="mt-2 section-heading">Browse services</h1>

      <form method="get" className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4">
        <input name="search" defaultValue={params.search || ""} placeholder="Search title or category" className="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none focus:border-emerald-500" />
        <select name="category" defaultValue={params.category || ""} className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
        <select name="serviceMode" defaultValue={params.serviceMode || ""} className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <option value="">All service modes</option>
          <option>Home Visit</option>
          <option>Shop Drop-off</option>
        </select>
        <select name="sort" defaultValue={params.sort || "newest"} className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <option value="newest">Newest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
        <button type="submit" className="button-primary md:col-span-4">Apply filters</button>
      </form>

      {services.length ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => <ServiceCard key={service._id} service={service} />)}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center">
          <p className="text-lg font-extrabold text-slate-800">No services match your search</p>
          <p className="mt-2 text-sm text-slate-500">Try another category or clear the filters.</p>
          <Link href="/services" className="button-secondary mt-4">Clear filters</Link>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-3">
          {page > 1 && <a className="button-secondary" href={`/services?${new URLSearchParams({ ...params, page: String(page - 1) }).toString()}`}>Previous</a>}
          <span className="grid h-10 place-items-center px-3 text-sm font-bold text-slate-600">Page {page} of {totalPages}</span>
          {page < totalPages && <a className="button-primary" href={`/services?${new URLSearchParams({ ...params, page: String(page + 1) }).toString()}`}>Next</a>}
        </div>
      )}
    </div>
  );
}
