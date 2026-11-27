import { TechnicianServiceEditor } from "@/components/technician-service-editor";

export default function AddServicePage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Add a Service</h1>
      <p className="mt-1 text-sm text-slate-500">New services are reviewed by an admin before appearing publicly.</p>
      <div className="mt-6"><TechnicianServiceEditor /></div>
    </div>
  );
}
