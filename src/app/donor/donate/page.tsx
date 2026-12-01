"use client";

import { useAuth } from "@/app/components/shared/AuthProvider";
import { BloodRequestTable } from "@/app/components/shared/BloodRequestTable";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";
import { formatBloodGroup } from "@/lib/bloodconnect";

export default function DonorRequestsPage() {
  const { user } = useAuth();
  const { requests, loading, error } = useBloodRequests();
  const matches = requests.filter(
    (request) =>
      request.bloodGroup === user?.bloodGroup &&
      (request.status === "PENDING" || request.status === "COORDINATING"),
  );

  if (loading) return <LoadingState label="Loading matching requests..." />;
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Blood requests</h2><p className="mt-1 text-sm text-slate-500">Open requests matching {formatBloodGroup(user?.bloodGroup)}</p></div>
      {error && <ErrorState message={error} />}
      {!user?.bloodGroup && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Add your blood group to your donor account to see matching requests.</div>}
      {!error && <BloodRequestTable requests={matches} hidePatientName emptyMessage="There are no open requests for your blood group." />}
      <p className="text-xs leading-5 text-slate-500">Requests can be viewed here, but the current API does not provide accept, schedule, or booking actions.</p>
    </div>
  );
}
