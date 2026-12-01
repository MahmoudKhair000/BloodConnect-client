"use client";

import { useAuth } from "@/app/components/shared/AuthProvider";
import { BloodRequestTable } from "@/app/components/shared/BloodRequestTable";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";

export default function RequestsPage() {
  const { user } = useAuth();
  const { requests, loading, error } = useBloodRequests({
    hospitalId: user?.hospitalId,
    enabled: Boolean(user?.hospitalId),
  });

  if (loading) return <LoadingState label="Loading blood requests..." />;
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Blood requests</h2><p className="mt-1 text-sm text-slate-500">Requests recorded for your hospital</p></div>
      {error && <ErrorState message={error} />}
      {!error && <BloodRequestTable requests={requests} emptyMessage="No requests are recorded for this hospital." />}
    </div>
  );
}
