import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminNavbar } from '@/components/admin/AdminNavbar'
import { StatCard } from '@/components/admin/StatCard'
import { SalesChart } from '@/components/admin/SalesChart'

export const AdminDashboardPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
    <AdminSidebar />
    <section>
      <AdminNavbar />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><StatCard label="Total Books" value="12,530" /><StatCard label="Total Orders" value="4,210" /><StatCard label="Total Revenue" value="INR 89L" /><StatCard label="Total Customers" value="11,204" /></div>
      <div className="mt-4 rounded-xl border p-4"><h2 className="mb-2 font-semibold">Sales this week</h2><SalesChart /></div>
    </section>
  </div>
)
