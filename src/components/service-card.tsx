import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";

export type Service = {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  technicianName: string;
};

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Image src={service.image} alt={service.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{service.category}</span>
          <span className="text-xs font-bold text-slate-500">{service.serviceMode}</span>
        </div>
        <h3 className="mt-4 line-clamp-2 text-lg font-extrabold text-slate-950">{service.title}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15} /> {service.serviceArea}</p>
        <p className="mt-2 text-sm text-slate-600">By <span className="font-bold text-slate-800">{service.technicianName}</span></p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div><p className="text-xs text-slate-500">Starting at</p><p className="text-xl font-extrabold text-slate-950">${service.basePrice}</p></div>
          <Link href={`/services/${service._id}`} className="button-primary">View Details</Link>
        </div>
      </div>
    </article>
  );
}
