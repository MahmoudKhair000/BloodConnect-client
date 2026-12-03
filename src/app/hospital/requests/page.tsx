"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { useBloodRequests } from "@/app/components/shared/useBloodRequests";
import { apiRequest } from "@/lib/apiConfig";
import { formatBloodGroup, formatEnumLabel, type BloodGroup, type BloodRequest, type BloodRequestStatus } from "@/lib/bloodconnect";

export default function RequestsPage() {
  const { user } = useAuth();
  const { requests, loading, error, reload } = useBloodRequests({
    hospitalId: user?.hospitalId,
    enabled: Boolean(user?.hospitalId),
  });
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const [showAppointment, setShowAppointment] = useState(false);
  const [editingId, setEditingId] = useState("");
  const bloodGroups: BloodGroup[] = ["A_POSITIVE","A_NEGATIVE","B_POSITIVE","B_NEGATIVE","AB_POSITIVE","AB_NEGATIVE","O_POSITIVE","O_NEGATIVE"];

  async function changeStatus(id: string, status: BloodRequestStatus) {
    setBusy(id);
    setActionError("");
    try {
      await apiRequest(`requests/${id}/${status}`, { method: "PATCH" });
      reload();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Could not update request.");
    } finally {
      setBusy("");
    }
  }

  async function createAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const startsAt = String(form.get("startsAt") ?? "");
    setBusy("appointment");
    setActionError("");
    try {
      await apiRequest("requests/appointments", {
        method: "POST",
        body: {
          startsAt: new Date(startsAt).toISOString(),
          capacity: Number(form.get("capacity")),
        },
      });
      setShowAppointment(false);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Could not create appointment.");
    } finally {
      setBusy("");
    }
  }

  async function editRequest(event: FormEvent<HTMLFormElement>, request: BloodRequest) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const deadline = String(form.get("requiredBy") ?? "");
    setBusy(request.id);
    setActionError("");
    try {
      await apiRequest<BloodRequest>(`requests/edit/${request.id}`, {
        method: "PATCH",
        body: {
          patientName: String(form.get("patientName") ?? ""),
          bloodGroup: String(form.get("bloodGroup") ?? ""),
          units: Number(form.get("units")),
          requiredBy: deadline ? new Date(deadline).toISOString() : null,
        },
      });
      setEditingId("");
      reload();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Could not edit request.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <LoadingState label="Loading blood requests..." />;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold tracking-tight">Blood requests</h2><p className="mt-1 text-sm text-slate-500">Requests recorded for your hospital</p></div>
        <button type="button" onClick={() => setShowAppointment((open) => !open)} className="min-h-10 rounded-xl border border-slate-300 px-4 text-xs font-bold">Offer appointment</button>
      </div>
      {error && <ErrorState message={error} />}
      {actionError && <ErrorState message={actionError} />}
      {showAppointment && (
        <form onSubmit={createAppointment} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Appointment date and time<input name="startsAt" type="datetime-local" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
          <label className="text-xs font-bold text-slate-700">Capacity<input name="capacity" type="number" min="1" step="1" defaultValue="1" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
          <button disabled={busy === "appointment"} className="min-h-11 rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white sm:col-span-2">{busy === "appointment" ? "Creating..." : "Create appointment option"}</button>
        </form>
      )}
      {editingId && (() => {
        const request = requests.find((item) => item.id === editingId);
        if (!request) return null;
        return (
          <form onSubmit={(event) => editRequest(event, request)} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Patient name<input name="patientName" required defaultValue={request.patientName} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
            <label className="text-xs font-bold text-slate-700">Blood group<select name="bloodGroup" defaultValue={request.bloodGroup} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">{bloodGroups.map((group) => <option key={group} value={group}>{formatBloodGroup(group)}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-700">Units<input name="units" type="number" min="1" step="1" required defaultValue={request.units} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">Required by<input name="requiredBy" type="datetime-local" defaultValue={request.requiredBy ? new Date(request.requiredBy).toISOString().slice(0, 16) : ""} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
            <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setEditingId("")} className="min-h-10 rounded-xl border border-slate-300 px-4 text-xs font-bold">Cancel</button><button disabled={busy === request.id} className="min-h-10 rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white">Save changes</button></div>
          </form>
        );
      })()}
      {requests.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left">
            <thead><tr className="border-b border-slate-100 bg-[#f8f9ff]">{["Patient", "Blood group", "Units", "Required by", "Status", "Actions"].map((label) => <th key={label} className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</th>)}</tr></thead>
            <tbody>{requests.map((request) => (
              <tr key={request.id} className="border-b border-slate-100 last:border-0">
                <td className="px-5 py-4 text-xs font-bold">{request.patientName}</td>
                <td className="px-5 py-4 text-xs">{formatBloodGroup(request.bloodGroup)}</td>
                <td className="px-5 py-4 text-xs">{request.units}</td>
                <td className="px-5 py-4 text-xs">{request.requiredBy ? new Date(request.requiredBy).toLocaleString() : "No deadline"}</td>
                <td className="px-5 py-4 text-xs font-semibold">{formatEnumLabel(request.status)}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    {(request.status === "PENDING" || request.status === "COORDINATING") && <button disabled={busy === request.id} onClick={() => setEditingId(request.id)} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-bold">Edit</button>}
                    {request.status === "PENDING" && <button disabled={busy === request.id} onClick={() => changeStatus(request.id, "COORDINATING")} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-bold">Coordinate</button>}
                    {request.status === "COORDINATING" && <button disabled={busy === request.id} onClick={() => changeStatus(request.id, "SCHEDULED")} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-bold">Schedule</button>}
                    {request.status === "SCHEDULED" && <button disabled={busy === request.id} onClick={() => changeStatus(request.id, "FULFILLED")} className="rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white">Fulfill</button>}
                    {!["FULFILLED", "CANCELLED"].includes(request.status) && <button disabled={busy === request.id} onClick={() => changeStatus(request.id, "CANCELLED")} className="rounded-lg border border-red-200 px-3 py-2 text-[11px] font-bold text-red-700">Cancel</button>}
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No requests are recorded for this hospital.</div>}
    </div>
  );
}
