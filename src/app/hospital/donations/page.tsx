import { EmptyState } from "@/app/components/shared/ApiState";

export default function DonationsPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Donations</h2><p className="mt-1 text-sm text-slate-500">Donation records will appear here when the API supports them.</p></div>
      <EmptyState message="The Donation model exists, but the Express API does not currently expose donation endpoints." />
    </div>
  );
}
