"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";

type ServiceRecord = {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: string;
  isAvailable: boolean;
};

export default function AdminServicesPage() {
  const [status, setStatus] = useState("pending");
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authorizedApiFetch(`/api/admin/services?status=${status}`)
      .then((result) => { if (active) setServices(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load services"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status]);

  async function decide(service: ServiceRecord, approvalStatus: "approved" | "rejected") {
    setBusyId(service._id);
    try {
      await authorizedApiFetch(`/api/admin/services/${service._id}/approval`, { method: "PATCH", body: JSON.stringify({ approvalStatus }) });
      setServices((current) => current.filter((item) => item._id !== service._id));
      toast.success(`Service ${approvalStatus}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update service approval");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-extrabold">Service Approval</h1><p className="mt-1 text-sm text-slate-500">Review technician listings and their public visibility.</p></div>
        <select aria-label="Filter by approval status" value={status} onChange={(event) => { setLoading(true); setStatus(event.target.value); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      </div>
      {loading ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading services...</div> : services.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">No {status} services</div> : (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {services.map((service) => (
            <article key={service._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div role="img" aria-label={`${service.title} service image`} className="h-48 bg-slate-100 bg-cover bg-center" style={{ backgroundImage: `url("${service.image}")` }} />
              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{service.category}</p><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize">{service.approvalStatus}</span></div>
                <h2 className="mt-2 text-lg font-extrabold">{service.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                <p className="mt-3 text-sm text-slate-500">By {service.technicianName} · {service.technicianEmail} · ${service.basePrice}</p>
                <div className="mt-4 flex gap-2">
                  {service.approvalStatus !== "approved" && <button type="button" disabled={busyId === service._id} onClick={() => void decide(service, "approved")} className="button-primary h-10 px-4">Approve</button>}
                  {service.approvalStatus !== "rejected" && <button type="button" disabled={busyId === service._id} onClick={() => void decide(service, "rejected")} className="h-10 rounded-lg border border-red-200 px-4 text-sm font-bold text-red-700 hover:bg-red-50">Reject</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
