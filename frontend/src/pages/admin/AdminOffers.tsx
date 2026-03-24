import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const AdminOffersPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><h1 className="mb-3 text-xl font-bold">Offers & Coupons</h1><p className="text-sm">Create percentage and flat coupons with date ranges.</p></section></div>
)
