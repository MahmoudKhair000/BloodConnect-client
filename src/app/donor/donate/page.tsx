"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";
import { apiRequest } from "@/lib/apiConfig";
import {
  formatBloodGroup,
  formatEnumLabel,
  type AppointmentSlot,
  type Donation,
} from "@/lib/bloodconnect";

export default function DonorRequestsPage() {
  const { user } = useAuth();
  const { requests, loading, error } = useBloodRequests();
  const [slots, setSlots] = useState<Record<string, AppointmentSlot[]>>({});
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const matches = useMemo(
    () =>
      requests.filter(
        (request) =>
          request.bloodGroup === user?.bloodGroup &&
          (request.status === "PENDING" || request.status === "COORDINATING"),
      ),
    [requests, user?.bloodGroup],
  );

  useEffect(() => {
    if (!matches.length) return;
    let active = true;
    Promise.all(
      matches.map(async (request) => [
        request.id,
        await apiRequest<AppointmentSlot[]>(`requests/${request.id}/appointments`),
      ] as const),
    )
      .then((entries) => {
        if (active) setSlots(Object.fromEntries(entries));
      })
      .catch((caught: unknown) => {
        if (active) setActionError(caught instanceof Error ? caught.message : "Could not load appointment options.");
      });
    return () => {
      active = false;
    };
  }, [matches]);

  async function accept(requestId: string, appointmentSlotId: string) {
    setBusy(requestId);
    setActionError("");
    setSuccess("");
    try {
      await apiRequest<Donation>(`requests/${requestId}/accept`, {
        method: "POST",
        body: { appointmentSlotId },
      });
      setSuccess("Request accepted and donation appointment booked.");
      setSlots((current) => ({ ...current, [requestId]: current[requestId]?.filter((slot) => slot.id !== appointmentSlotId) ?? [] }));
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Could not book this request.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <LoadingState label="Loading matching requests..." />;
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Blood requests</h2><p className="mt-1 text-sm text-slate-500">Open requests matching {formatBloodGroup(user?.bloodGroup)}</p></div>
      {error && <ErrorState message={error} />}
      {actionError && <ErrorState message={actionError} />}
      {success && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{success}</div>}
      {!user?.bloodGroup && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Add your blood group to your donor account to see matching requests.</div>}
      {matches.length ? (
        <div className="grid gap-3">
          {matches.map((request) => (
            <article key={request.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div><h3 className="text-sm font-bold">Request {request.id.slice(0, 8)}</h3><p className="mt-1 text-xs text-slate-500">{formatBloodGroup(request.bloodGroup)} · {request.units} unit(s) · {formatEnumLabel(request.status)}</p></div>
                <p className="text-xs text-slate-500">{request.requiredBy ? `Needed by ${new Date(request.requiredBy).toLocaleString()}` : "No deadline"}</p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-700">Available appointments</h4>
                {slots[request.id]?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {slots[request.id].map((slot) => (
                      <button key={slot.id} disabled={busy === request.id} onClick={() => accept(request.id, slot.id)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold hover:border-[#a61b35] disabled:opacity-60">
                        {new Date(slot.startsAt).toLocaleString()} · {slot.availableCapacity} spot(s)
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">No future appointment options are available for this request.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">There are no open requests for your blood group.</div>
      )}
    </div>
  );
}
