"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { apiRequest } from "@/lib/apiConfig";
import {
  formatBloodGroup,
  formatEnumLabel,
  type BloodRequest,
  type BloodComponent,
  type Donation,
  type DonationStatus,
  type Donor,
} from "@/lib/bloodconnect";

export default function DonationsPage() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const components: BloodComponent[] = ["WHOLE_BLOOD", "RED_CELLS", "PLATELETS", "PLASMA"];

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [nextDonations, nextDonors, nextRequests] = await Promise.all([
        apiRequest<Donation[]>("donations"),
        apiRequest<Donor[]>("donors"),
        apiRequest<BloodRequest[]>("requests"),
      ]);
      setDonations(nextDonations);
      setDonors(nextDonors);
      setRequests(nextRequests.filter((request) => request.hospitalId === user?.hospitalId));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load donations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user?.hospitalId) return;
    Promise.all([
      apiRequest<Donation[]>("donations"),
      apiRequest<Donor[]>("donors"),
      apiRequest<BloodRequest[]>("requests"),
    ])
      .then(([nextDonations, nextDonors, nextRequests]) => {
        setDonations(nextDonations);
        setDonors(nextDonors);
        setRequests(nextRequests.filter((request) => request.hospitalId === user.hospitalId));
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load donations."))
      .finally(() => setLoading(false));
  }, [user?.hospitalId]);

  async function createDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy("create");
    setError("");
    try {
      await apiRequest<Donation>("donations/new", {
        method: "POST",
        body: {
          donorId: String(form.get("donorId")),
          requestId: String(form.get("requestId") ?? "") || null,
        },
      });
      setShowForm(false);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not record donation.");
    } finally {
      setBusy("");
    }
  }

  async function editDonation(event: FormEvent<HTMLFormElement>, donation: Donation) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const expiresAt = String(form.get("expiresAt") ?? "");
    setBusy(donation.id);
    setError("");
    try {
      await apiRequest<Donation>(`donations/edit/${donation.id}`, {
        method: "POST",
        body: {
          component: String(form.get("component") ?? donation.component),
          units: Number(form.get("units")),
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        },
      });
      setEditingId("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not edit donation.");
    } finally {
      setBusy("");
    }
  }

  async function advance(donation: Donation, status: DonationStatus) {
    setBusy(donation.id);
    setError("");
    try {
      await apiRequest<Donation>(`donations/${donation.id}/status`, {
        method: "PATCH",
        body: { status },
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update donation.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <LoadingState label="Loading donations..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold tracking-tight">Donations</h2><p className="mt-1 text-sm text-slate-500">Schedule and process blood donations</p></div>
        <button type="button" onClick={() => setShowForm((open) => !open)} className="min-h-10 rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white">Record donation</button>
      </div>
      {error && <ErrorState message={error} />}
      {showForm && (
        <form onSubmit={createDonation} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Verified donor<select name="donorId" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="" disabled>Select donor</option>{donors.filter((donor) => donor.verificationStatus === "VERIFIED").map((donor) => <option key={donor.id} value={donor.id}>{donor.firstName} {donor.lastName} - {formatBloodGroup(donor.bloodGroup)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">Blood request (optional)<select name="requestId" defaultValue="" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"><option value="">No linked request</option>{requests.filter((request) => request.status !== "FULFILLED" && request.status !== "CANCELLED").map((request) => <option key={request.id} value={request.id}>{request.patientName} - {formatBloodGroup(request.bloodGroup)}</option>)}</select></label>
          <button disabled={busy === "create"} className="min-h-11 rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white disabled:opacity-60 sm:col-span-2">{busy === "create" ? "Recording..." : "Record scheduled donation"}</button>
        </form>
      )}
      {donations.length ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {donations.map((donation) => (
            <article key={donation.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold">{donation.donor ? `${donation.donor.firstName} ${donation.donor.lastName}` : donation.donorId.slice(0, 8)}</h3>
                  <p className="mt-1 text-xs text-slate-500">{formatBloodGroup(donation.bloodGroup)} · {formatEnumLabel(donation.component)} · {donation.units} unit(s)</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold">{formatEnumLabel(donation.status)}</span>
              </div>
              <p className="mt-3 text-xs text-slate-500">Expires: {donation.expiresAt ? new Date(donation.expiresAt).toLocaleString() : "Not set"}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {(donation.status === "SCHEDULED" || donation.status === "COLLECTED") && <button disabled={busy === donation.id} onClick={() => setEditingId((current) => current === donation.id ? "" : donation.id)} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-bold">Edit</button>}
                {donation.status === "SCHEDULED" && <button disabled={busy === donation.id} onClick={() => advance(donation, "COLLECTED")} className="rounded-lg border border-slate-300 px-3 py-2 text-[11px] font-bold">Collect</button>}
                {donation.status === "COLLECTED" && (user?.role === "MEDICAL_VERIFIER" || user?.role === "HOSPITAL_ADMIN") && <button disabled={busy === donation.id} onClick={() => advance(donation, "VERIFIED")} className="rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white">Verify</button>}
                {(donation.status === "SCHEDULED" || donation.status === "COLLECTED") && (user?.role === "MEDICAL_VERIFIER" || user?.role === "HOSPITAL_ADMIN") && <button disabled={busy === donation.id} onClick={() => advance(donation, "REJECTED")} className="rounded-lg border border-red-200 px-3 py-2 text-[11px] font-bold text-red-700">Reject</button>}
              </div>
              {editingId === donation.id && (
                <form onSubmit={(event) => editDonation(event, donation)} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
                  <label className="text-xs font-bold text-slate-700">Component<select name="component" defaultValue={donation.component} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-2 text-sm">{components.map((component) => <option key={component} value={component}>{formatEnumLabel(component)}</option>)}</select></label>
                  <label className="text-xs font-bold text-slate-700">Units<input name="units" type="number" min="1" step="1" required defaultValue={donation.units} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
                  <label className="text-xs font-bold text-slate-700">Expires at<input name="expiresAt" type="datetime-local" defaultValue={donation.expiresAt ? new Date(donation.expiresAt).toISOString().slice(0, 16) : ""} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-2 text-sm" /></label>
                  <div className="flex gap-2 sm:col-span-3"><button type="button" onClick={() => setEditingId("")} className="min-h-10 rounded-xl border border-slate-300 px-4 text-xs font-bold">Cancel</button><button disabled={busy === donation.id} className="min-h-10 rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white">Save changes</button></div>
                </form>
              )}
            </article>
          ))}
        </div>
      ) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No donations are recorded for this hospital.</div>}
    </div>
  );
}
