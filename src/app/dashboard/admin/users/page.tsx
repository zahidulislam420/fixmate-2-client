"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";
import { authorizedApiFetch } from "@/lib/api";

type UserRecord = {
  _id: string;
  name: string;
  email: string;
  role?: string;
  phone?: string;
  area?: string;
  createdAt?: string;
};

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authorizedApiFetch("/api/admin/users")
      .then((result) => { if (active) setUsers(result); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Could not load users"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function changeRole(user: UserRecord, role: string) {
    setBusyId(user._id);
    try {
      await authorizedApiFetch(`/api/admin/users/${user._id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      setUsers((current) => current.map((item) => item._id === user._id ? { ...item, role } : item));
      toast.success(`${user.name}'s role updated`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update user role");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Manage Users</h1>
      <p className="mt-1 text-sm text-slate-500">Review registered accounts and assign platform roles.</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading users...</p> : users.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No users found</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Joined</th><th className="px-5 py-4">Role</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const role = user.role || "customer";
                  const isSelf = session?.user.id === user._id;
                  return <tr key={user._id}>
                    <td className="px-5 py-4"><p className="font-bold text-slate-900">{user.name}</p><p className="mt-1 text-xs text-slate-500">{user.email}</p></td>
                    <td className="px-5 py-4 text-slate-600">{user.phone || "—"}<p className="mt-1 text-xs text-slate-500">{user.area || ""}</p></td>
                    <td className="px-5 py-4 text-slate-600">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="px-5 py-4">
                      <select aria-label={`Role for ${user.name}`} value={role} disabled={busyId === user._id || isSelf} onChange={(event) => void changeRole(user, event.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm disabled:opacity-60">
                        <option value="customer">Customer</option><option value="technician">Technician</option><option value="admin">Admin</option>
                      </select>
                      {isSelf && <p className="mt-1 text-xs text-slate-400">Your role is protected</p>}
                    </td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
