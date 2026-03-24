import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const AdminReviewsPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><h1 className="mb-3 text-xl font-bold">Reviews</h1><p className="text-sm">Approve, reject, and moderate customer reviews.</p></section></div>
)
