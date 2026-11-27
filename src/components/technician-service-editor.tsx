"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authorizedApiFetch } from "@/lib/api";
import { uploadImage } from "@/lib/image-upload";

export type TechnicianService = {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  approvalStatus: string;
  isAvailable: boolean;
};

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];

export function TechnicianServiceEditor({
  service,
  onCancel,
  onSaved,
}: {
  service?: TechnicianService;
  onCancel?: () => void;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [image, setImage] = useState(service?.image || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleImage(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller");
      return;
    }
    setUploading(true);
    try {
      setImage(await uploadImage(file));
      toast.success("Service image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload image");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const payload = {
        title: String(form.get("title")).trim(),
        category: String(form.get("category")),
        description: String(form.get("description")).trim(),
        image,
        basePrice: Number(form.get("basePrice")),
        estimatedDuration: String(form.get("estimatedDuration")).trim(),
        serviceMode: String(form.get("serviceMode")),
        serviceArea: String(form.get("serviceArea")).trim(),
      };
      await authorizedApiFetch(service ? `/api/services/${service._id}` : "/api/services", {
        method: service ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      toast.success(service ? "Service updated and sent for approval" : "Service created and sent for approval");
      if (onSaved) onSaved();
      else router.push("/dashboard/technician/my-services");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save service");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Service title" id="title"><input id="title" name="title" defaultValue={service?.title} required maxLength={120} className={inputClass} /></Field>
        <Field label="Category" id="category">
          <select id="category" name="category" defaultValue={service?.category || categories[0]} className={inputClass}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </Field>
        <Field label="Base price ($)" id="basePrice"><input id="basePrice" name="basePrice" type="number" min="0.01" step="0.01" defaultValue={service?.basePrice} required className={inputClass} /></Field>
        <Field label="Estimated duration" id="estimatedDuration"><input id="estimatedDuration" name="estimatedDuration" defaultValue={service?.estimatedDuration} required maxLength={80} placeholder="e.g. 1-2 hours" className={inputClass} /></Field>
        <Field label="Service mode" id="serviceMode">
          <select id="serviceMode" name="serviceMode" defaultValue={service?.serviceMode || "Home Visit"} className={inputClass}>
            <option>Home Visit</option>
            <option>Shop Drop-off</option>
          </select>
        </Field>
        <Field label="Service area" id="serviceArea"><input id="serviceArea" name="serviceArea" defaultValue={service?.serviceArea} required maxLength={120} placeholder="e.g. Downtown, Springfield" className={inputClass} /></Field>
        <div className="sm:col-span-2">
          <Field label="Description" id="description"><textarea id="description" name="description" defaultValue={service?.description} required maxLength={2000} rows={5} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></Field>
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-bold text-slate-800">Service image</span>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div role="img" aria-label={image ? "Service image preview" : "No service image selected"} className="h-28 w-40 shrink-0 rounded-xl bg-slate-100 bg-cover bg-center" style={image ? { backgroundImage: `url("${image}")` } : undefined} />
            <div>
              <label htmlFor="serviceImage" className="button-secondary inline-flex h-10 cursor-pointer items-center px-4">{uploading ? "Uploading..." : image ? "Change image" : "Upload image"}</label>
              <input id="serviceImage" type="file" accept="image/*" disabled={uploading} onChange={(event) => void handleImage(event.currentTarget.files?.[0])} className="sr-only" />
              <p className="mt-2 text-xs text-slate-500">Image upload is limited to 5 MB.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving || uploading || !image} className="button-primary h-11 min-w-40">{saving ? "Saving..." : service ? "Save changes" : "Create service"}</button>
        {onCancel && <button type="button" onClick={onCancel} className="button-secondary h-11 px-5">Cancel</button>}
      </div>
    </form>
  );
}

const inputClass = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-1.5 block text-sm font-bold text-slate-800">{label}</label>{children}</div>;
}
