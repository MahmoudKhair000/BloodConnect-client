"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiConfig";
import type { Donor } from "@/lib/bloodconnect";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { formatBloodGroup, formatEnumLabel } from "@/lib/bloodconnect";

export default function ProfilePage() {
  const { user } = useAuth();
  const [donor, setDonor] = useState<Donor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    apiRequest<Donor>(`donors/${user.id}`)
      .then(setDonor)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load donor profile."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (loading) return <LoadingState label="Loading donor profile..." />;
  return (
    <div className="max-w-3xl space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Donor profile</h2><p className="mt-1 text-sm text-slate-500">Account details from your donor record</p></div>
      {error && <ErrorState message={error} />}
      {donor && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              ["First name", donor.firstName],
              ["Last name", donor.lastName],
              ["Email", donor.email],
              ["Phone", donor.contactPhone],
              ["Blood group", formatBloodGroup(donor.bloodGroup)],
              ["Account status", formatEnumLabel(donor.status)],
              ["Verification", formatEnumLabel(donor.verificationStatus)],
            ].map(([label, value]) => <div key={label}><div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</div><div className="mt-1 text-sm font-semibold text-slate-800">{value}</div></div>)}
          </div>
          <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">Profile editing is not enabled here because the current donor edit route does not attach authentication middleware.</p>
        </section>
      )}
    </div>
  );
}
