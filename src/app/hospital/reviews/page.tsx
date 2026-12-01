import { EmptyState } from "@/app/components/shared/ApiState";

export default function ReviewsPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-extrabold tracking-tight">Reviews</h2><p className="mt-1 text-sm text-slate-500">No review workflow is available in the current API.</p></div>
      <EmptyState message="The API has no review or verification action endpoints yet." />
    </div>
  );
}
