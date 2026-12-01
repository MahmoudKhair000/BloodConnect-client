import { EmptyState } from "@/app/components/shared/ApiState";

export default function HistoryPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Donation history</h2><p className="mt-1 text-sm text-slate-500">Completed donation records associated with your account</p></div>
      <EmptyState message="The Donation model exists, but the Express API does not currently expose donation history endpoints." />
    </div>
  );
}
