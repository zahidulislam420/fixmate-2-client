import Image from "next/image";
import { Clock3, MapPin, Wrench } from "lucide-react";
import { notFound } from "next/navigation";
import { RequestRepair } from "@/components/request-repair";

type Props = { params: Promise<{ id: string }> };

export default async function ServiceDetailsPage({ params }: Props) {
  const { id } = await params;
  let service = null;
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/services/${id}`, { cache: "no-store" });
    if (response.ok) service = await response.json();
  } catch {
    service = null;
  }
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-slate-100">
            <Image src={service.image} alt={service.title} fill sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" />
          </div>
          <p className="mt-6 text-sm font-bold text-emerald-700">{service.category}</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950 sm:text-4xl">{service.title}</h1>
          <p className="mt-5 leading-7 text-slate-600">{service.description}</p>
        </div>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Starting price</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-950">${service.basePrice}</p>
          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm text-slate-600">
            <p className="flex items-center gap-2"><Clock3 size={17} /> {service.estimatedDuration}</p>
            <p className="flex items-center gap-2"><Wrench size={17} /> {service.serviceMode}</p>
            <p className="flex items-center gap-2"><MapPin size={17} /> {service.serviceArea}</p>
          </div>
          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Technician</p>
            <p className="mt-1 font-extrabold text-slate-900">{service.technicianName}</p>
          </div>
          <RequestRepair serviceId={id} />
        </aside>
      </div>
    </div>
  );
}
