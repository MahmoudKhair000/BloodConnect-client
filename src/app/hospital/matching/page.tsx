"use client";

import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";
import { formatBloodGroup, formatEnumLabel } from "@/lib/bloodconnect";
import { StatusBadge } from "@/app/components/ui/StatusBadge";

export default function MatchingPage() {
  const { user } = useAuth();
  const { requests, loading, error } = useBloodRequests({
    hospitalId: user?.hospitalId,
    enabled: Boolean(user?.hospitalId),
  });

  if (loading) return <LoadingState label="Loading request candidates..." />;
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Request candidates</h2><p className="mt-1 text-sm text-slate-500">Donors linked to requests in the API</p></div>
      {error && <ErrorState message={error} />}
      <div className="space-y-3">
        {requests.map((request) => (
          <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><h3 className="text-sm font-bold">{request.patientName}</h3><p className="mt-1 text-xs text-slate-500">{formatBloodGroup(request.bloodGroup)} · {request.units} {request.units === 1 ? "unit" : "units"} · {formatEnumLabel(request.status)}</p></div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold text-slate-700">Linked donors ({request.candidates.length})</h4>
              {request.candidates.length ? (
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {request.candidates.map((candidate) => (
                    <li key={candidate.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fdf2f4] text-[10px] font-bold text-[#a61b35]">{candidate.firstName[0]}{candidate.lastName[0]}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold">{candidate.firstName} {candidate.lastName}</div>
                        <div className="mt-1 text-[11px] text-slate-500">{formatBloodGroup(candidate.bloodGroup)}</div>
                      </div>
                      <StatusBadge label={formatEnumLabel(candidate.verificationStatus)} tone={candidate.verificationStatus === "VERIFIED" ? "success" : "neutral"} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No donors are linked to this request yet.</p>
              )}
            </div>
          </article>
        ))}
        {!requests.length && !error && <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No requests have been created for this hospital.</div>}
      </div>
      <p className="text-xs leading-5 text-slate-500">The API returns donor records linked to each request. Donor search and candidate-management actions are not available yet.</p>
    </div>
  );
}
