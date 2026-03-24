import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const AdminSettingsPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><h1 className="mb-3 text-xl font-bold">Admin Settings</h1><p className="text-sm">Configure WhatsApp number, operational costs, and platform controls.</p></section></div>
)
