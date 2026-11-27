"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  area?: string;
  bio?: string;
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading profile...</div>;
  }
  if (!session) return null;

  return <ProfileForm key={session.user.id} user={session.user as ProfileUser} />;
}

function ProfileForm({ user }: { user: ProfileUser }) {
  const [name, setName] = useState(user.name);
  const [image, setImage] = useState(user.image || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [area, setArea] = useState(user.area || "");
  const [bio, setBio] = useState(user.bio || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function uploadPhoto(file: File | undefined) {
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
      toast.success("Profile photo uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload profile photo");
    } finally {
      setUploading(false);
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await authClient.updateUser({ name: name.trim(), image, phone: phone.trim(), area: area.trim(), bio: bio.trim() });
      if (result.error) {
        toast.error(result.error.message || "Could not update profile");
        return;
      }
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-950">Update Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Keep your contact details and service area up to date.</p>
      <form onSubmit={saveProfile} className="mt-6 max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            role="img"
            aria-label={image ? `${name}'s profile photo` : "No profile photo"}
            className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-emerald-100 bg-cover bg-center text-3xl font-extrabold text-emerald-800"
            style={image ? { backgroundImage: `url("${image}")` } : undefined}
          >
            {!image && name.charAt(0).toUpperCase()}
          </div>
          <div>
            <label htmlFor="profilePhoto" className="button-secondary inline-flex h-10 cursor-pointer items-center px-4">
              {uploading ? "Uploading..." : image ? "Change photo" : "Upload photo"}
            </label>
            <input id="profilePhoto" type="file" accept="image/*" disabled={uploading} onChange={(event) => void uploadPhoto(event.currentTarget.files?.[0])} className="sr-only" />
            <p className="mt-2 text-xs text-slate-500">JPG, PNG, GIF or WebP. Maximum file size: 5 MB.</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" id="name">
            <input id="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} className={inputClass} />
          </Field>
          <Field label="Email address" id="email">
            <input id="email" type="email" value={user.email} readOnly className={`${inputClass} bg-slate-50 text-slate-500`} />
          </Field>
          <Field label="Phone number" id="phone">
            <input id="phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30} className={inputClass} />
          </Field>
          <Field label="Area / city" id="area">
            <input id="area" value={area} onChange={(event) => setArea(event.target.value)} maxLength={120} className={inputClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="About me" id="bio">
              <textarea id="bio" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={500} rows={4} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
            </Field>
            <p className="mt-1 text-right text-xs text-slate-400">{bio.length}/500</p>
          </div>
        </div>
        <button type="submit" disabled={saving || uploading || !name.trim()} className="button-primary h-11 min-w-36">
          {saving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}

const inputClass = "h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-slate-800">{label}</label>
      {children}
    </div>
  );
}

async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch("/api/upload/image", { method: "POST", body: formData });
  const result = await response.json() as { url?: string; message?: string };
  if (!response.ok || !result.url) throw new Error(result.message || "Could not upload image");
  return result.url;
}
