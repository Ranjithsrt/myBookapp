import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const AdminOrdersPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><h1 className="mb-3 text-xl font-bold">Orders</h1><p className="text-sm">Status tabs, date range, and order actions are available here.</p></section></div>
)
