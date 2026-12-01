"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiConfig";
import type { StaffMember } from "@/lib/bloodconnect";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { EmptyState, ErrorState, LoadingState } from "@/app/components/shared/ApiState";

export default function StaffPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.hospitalId) return;
    apiRequest<StaffMember[]>(`staff/hospital/${user.hospitalId}`)
      .then(setStaff)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load staff."))
      .finally(() => setLoading(false));
  }, [user?.hospitalId]);

  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Hospital staff</h2><p className="mt-1 text-sm text-slate-500">Staff records associated with your hospital</p></div>
      {loading && <LoadingState label="Loading staff..." />}
      {error && <ErrorState message={error} />}
      {!loading && !error && !staff.length && <EmptyState message="No staff records were returned for this hospital." />}
      {!!staff.length && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[600px] text-left">
            <thead><tr className="border-b border-slate-100 bg-[#f8f9ff]">{["Name", "Email", "Status"].map((item) => <th key={item} className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{item}</th>)}</tr></thead>
            <tbody>{staff.map((member) => <tr key={member.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-xs font-bold">{member.firstName} {member.lastName}</td><td className="px-5 py-4 text-xs text-slate-600">{member.email}</td><td className="px-5 py-4 text-xs text-slate-600">{member.status}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500">The API currently omits staff roles from the hospital staff listing.</p>
    </div>
  );
}
