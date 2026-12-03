"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/app/components/shared/AuthProvider";
import { ErrorState, LoadingState } from "@/app/components/shared/ApiState";
import { apiRequest } from "@/lib/apiConfig";
import {
  formatBloodGroup,
  formatEnumLabel,
  type BloodComponent,
  type BloodGroup,
  type HospitalInventory,
  type InventoryOperation,
} from "@/lib/bloodconnect";

const bloodGroups: BloodGroup[] = [
  "A_POSITIVE", "A_NEGATIVE", "B_POSITIVE", "B_NEGATIVE",
  "AB_POSITIVE", "AB_NEGATIVE", "O_POSITIVE", "O_NEGATIVE",
];
const components: BloodComponent[] = ["WHOLE_BLOOD", "RED_CELLS", "PLATELETS", "PLASMA"];
const operations: InventoryOperation[] = ["ADD", "REMOVE", "RESERVE", "RELEASE"];

export default function InventoryPage() {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<HospitalInventory | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!user?.hospitalId) return;
    apiRequest<HospitalInventory>(`hospitals/${user.hospitalId}/inventory`)
      .then(setInventory)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load inventory."))
      .finally(() => setLoading(false));
  }, [user?.hospitalId]);

  async function adjust(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.hospitalId) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const updated = await apiRequest<HospitalInventory>(`hospitals/${user.hospitalId}/inventory/adjust`, {
        method: "POST",
        body: {
          bloodGroup: String(form.get("bloodGroup")),
          component: String(form.get("component")),
          units: Number(form.get("units")),
          operation: String(form.get("operation")),
        },
      });
      setInventory(updated);
      setSaved("Inventory adjusted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not adjust inventory.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingState label="Loading inventory..." />;

  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Blood inventory</h2><p className="mt-1 text-sm text-slate-500">Available and reserved units by blood group and component</p></div>
      {error && <ErrorState message={error} />}
      {saved && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{saved}</div>}

      {user?.role === "HOSPITAL_ADMIN" && (
        <form onSubmit={adjust} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-bold text-slate-700">Blood group<select name="bloodGroup" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">{bloodGroups.map((group) => <option key={group} value={group}>{formatBloodGroup(group)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">Component<select name="component" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">{components.map((component) => <option key={component} value={component}>{formatEnumLabel(component)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">Operation<select name="operation" className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm">{operations.map((operation) => <option key={operation} value={operation}>{formatEnumLabel(operation)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">Units<input name="units" type="number" min="1" step="1" required className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" /></label>
          <button disabled={busy} className="min-h-11 self-end rounded-xl bg-[#a61b35] px-4 text-xs font-bold text-white disabled:opacity-60">{busy ? "Saving..." : "Adjust"}</button>
        </form>
      )}

      {inventory?.stocks.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[650px] text-left">
            <thead><tr className="border-b border-slate-100 bg-[#f8f9ff]">{["Blood group", "Component", "Available", "Reserved"].map((label) => <th key={label} className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</th>)}</tr></thead>
            <tbody>{inventory.stocks.map((stock) => <tr key={stock.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4 text-xs font-bold">{formatBloodGroup(stock.bloodGroup)}</td><td className="px-5 py-4 text-xs text-slate-600">{formatEnumLabel(stock.component)}</td><td className="px-5 py-4 text-xs font-semibold">{stock.availableUnits}</td><td className="px-5 py-4 text-xs text-slate-600">{stock.reservedUnits}</td></tr>)}</tbody>
          </table>
        </div>
      ) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No inventory rows are available.</div>}
    </div>
  );
}
