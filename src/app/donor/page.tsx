"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { BloodRequestTable } from "@/app/components/shared/BloodRequestTable";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";
import { formatBloodGroup } from "@/lib/bloodconnect";
import { MetricCard } from "@/app/components/ui/MetricCard";

export default function DonorDashboard() {
  const { user } = useAuth();
  const { requests, loading, error } = useBloodRequests();
  const openRequests = requests.filter(
    (request) =>
      user?.bloodGroup &&
      request.bloodGroup === user.bloodGroup &&
      (request.status === "PENDING" || request.status === "COORDINATING"),
  );

  if (loading) return <LoadingState label="Loading blood requests..." />;
  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#f8d7dc] bg-gradient-to-br from-white to-red-50 p-5 sm:flex-row sm:items-center dark:from-surface-container dark:to-primary-dark">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#a61b35]">Donor workspace</div>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight">Welcome, {user?.firstName}</h2>
          <p className="mt-1 text-sm text-slate-600">Blood group: {formatBloodGroup(user?.bloodGroup)}</p>
        </div>
        <Link href="/donor/donate" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#a61b35] px-5 text-sm font-bold text-white">
          View blood requests <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {!error && (
        <section className="grid gap-3 sm:grid-cols-2">
          <MetricCard label="Open requests" value={String(requests.filter((request) => request.status === "PENDING" || request.status === "COORDINATING").length)} detail="Across all blood groups" tone="neutral" />
          <MetricCard label="Matching your blood group" value={String(openRequests.length)} detail="Pending or coordinating" tone={openRequests.length ? "warning" : "neutral"} />
        </section>
      )}

      <section className="space-y-3">
        <div><h3 className="text-sm font-bold">Requests matching your blood group</h3><p className="mt-1 text-xs text-slate-500">Matches use blood group only; location and donation booking are not available in the API.</p></div>
        {error ? null : <BloodRequestTable requests={openRequests.slice(0, 5)} hidePatientName emptyMessage="No open requests currently match your blood group." />}
      </section>
    </div>
  );
}
