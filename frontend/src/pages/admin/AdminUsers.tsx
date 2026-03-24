import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const AdminUsersPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><h1 className="mb-3 text-xl font-bold">Users</h1><p className="text-sm">View users, order counts, and ban/unban actions.</p></section></div>
)
