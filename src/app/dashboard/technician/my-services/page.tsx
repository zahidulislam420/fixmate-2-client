"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { TechnicianServiceEditor, type TechnicianService } from "@/components/technician-service-editor";
import { authorizedApiFetch } from "@/lib/api";

const approvalStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
};

export default function MyServicesPage() {
  const [services, setServices] = useState<TechnicianService[]>([]);
  const [editing, setEditing] = useState<TechnicianService | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setServices(await authorizedApiFetch("/api/technician/services"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load services");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/technician/services")
      .then((result) => { if (active) setServices(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load services"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function toggleAvailability(service: TechnicianService) {
    try {
      await authorizedApiFetch(`/api/services/${service._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: !service.isAvailable }),
      });
      setServices((current) => current.map((item) => item._id === service._id ? { ...item, isAvailable: !item.isAvailable } : item));
      toast.success(service.isAvailable ? "Service paused" : "Service made available");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update service availability");
    }
  }

  async function deleteService(service: TechnicianService) {
    if (!window.confirm(`Delete "${service.title}"? This cannot be undone.`)) return;
    try {
      await authorizedApiFetch(`/api/services/${service._id}`, { method: "DELETE" });
      setServices((current) => current.filter((item) => item._id !== service._id));
      toast.success("Service deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete service");
    }
  }

  if (editing) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold">Edit Service</h1>
        <div className="mt-6"><TechnicianServiceEditor key={editing._id} service={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); void refresh(); }} /></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">My Services</h1>
      <p className="mt-1 text-sm text-slate-500">Manage your listings and admin approval status.</p>
      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">No services created yet</p><Link href="/dashboard/technician/add-service" className="button-primary mt-4">Add your first service</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {services.map((service) => (
            <article key={service._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col sm:flex-row">
                <div role="img" aria-label={`${service.title} service image`} className="h-44 shrink-0 bg-slate-100 bg-cover bg-center sm:w-44" style={{ backgroundImage: `url("${service.image}")` }} />
                <div className="min-w-0 flex-1 p-5">
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${approvalStyles[service.approvalStatus] || "bg-slate-100 text-slate-700"}`}>{service.approvalStatus}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${service.isAvailable ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-600"}`}>{service.isAvailable ? "Available" : "Paused"}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-extrabold">{service.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{service.category} · {service.serviceMode} · ${service.basePrice}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setEditing(service)} className="button-secondary h-9 px-3 text-sm">Edit</button>
                    <button type="button" onClick={() => void toggleAvailability(service)} className="button-secondary h-9 px-3 text-sm">{service.isAvailable ? "Pause" : "Make available"}</button>
                    <button type="button" onClick={() => void deleteService(service)} className="h-9 rounded-lg border border-red-200 px-3 text-sm font-bold text-red-700 hover:bg-red-50">Delete</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
