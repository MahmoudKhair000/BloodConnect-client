"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { apiRequest } from "@/lib/apiConfig";
import { formatBloodGroup, formatEnumLabel, type Donation } from "@/lib/bloodconnect";

export default function ReviewsPage() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setDonations(await apiRequest<Donation[]>("donations"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load donations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiRequest<Donation[]>("donations")
      .then(setDonations)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load donations."))
      .finally(() => setLoading(false));
  }, []);

  async function setExpiry(donation: Donation, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const expiresAt = String(form.get("expiresAt") ?? "");
    setBusy(donation.id);
    setError("");
    try {
      await apiRequest<Donation>(`donations/edit/${donation.id}`, {
        method: "POST",
        body: { expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null },
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not set expiry.");
    } finally {
      setBusy("");
    }
  }

  async function review(donation: Donation, status: "VERIFIED" | "REJECTED") {
    setBusy(donation.id);
    setError("");
    try {
      await apiRequest<Donation>(`donations/${donation.id}/status`, {
        method: "PATCH",
        body: { status },
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not complete review.");
    } finally {
      setBusy("");
    }
  }

  async function markExpired(donation: Donation) {
    setBusy(donation.id);
    setError("");
    try {
      await apiRequest<Donation>(`donations/${donation.id}/status`, {
        method: "PATCH",
        body: { status: "EXPIRED" },
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not expire donation.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <LoadingState label="Loading review queue..." />;
  const reviewable = donations.filter((donation) => donation.status === "COLLECTED");

  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Donation reviews</h2><p className="mt-1 text-sm text-slate-500">Set expiry dates, then verify or reject collected donations</p></div>
      {error && <ErrorState message={error} />}
      {reviewable.length ? (
        <div className="grid gap-3">
          {reviewable.map((donation) => (
            <article key={donation.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div><h3 className="text-sm font-bold">{donation.donor ? `${donation.donor.firstName} ${donation.donor.lastName}` : "Donation"}</h3><p className="mt-1 text-xs text-slate-500">{formatBloodGroup(donation.bloodGroup)} · {formatEnumLabel(donation.component)} · {donation.units} unit(s)</p></div>
                <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-700">{formatEnumLabel(donation.status)}</span>
              </div>
              {(user?.role === "MEDICAL_VERIFIER" || user?.role === "HOSPITAL_ADMIN") ? (
                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end">
                  <form onSubmit={(event) => setExpiry(donation, event)} className="flex flex-1 gap-2">
                    <label className="flex-1 text-xs font-bold text-slate-700">Expires at<input name="expiresAt" type="datetime-local" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
                    <button disabled={busy === donation.id} className="mt-6 min-h-11 rounded-xl border border-slate-300 px-4 text-xs font-bold">Save</button>
                  </form>
                  <button disabled={busy === donation.id} onClick={() => review(donation, "VERIFIED")} className="min-h-11 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white disabled:opacity-60">Verify</button>
                  <button disabled={busy === donation.id} onClick={() => review(donation, "REJECTED")} className="min-h-11 rounded-xl border border-red-200 px-4 text-xs font-bold text-red-700 disabled:opacity-60">Reject</button>
                  {donation.expiresAt && new Date(donation.expiresAt) <= new Date() && <button disabled={busy === donation.id} onClick={() => markExpired(donation)} className="min-h-11 rounded-xl border border-slate-300 px-4 text-xs font-bold disabled:opacity-60">Mark expired</button>}
                </div>
              ) : <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">Only medical verifiers or hospital administrators can review donations.</p>}
            </article>
          ))}
        </div>
      ) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No collected donations are waiting for review.</div>}
    </div>
  );
}
