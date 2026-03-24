export const Sidebar = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <aside className="rounded-xl border border-black/10 bg-card p-4 dark:border-white/10">
    <h3 className="mb-3 font-semibold">{title}</h3>
    {children}
  </aside>
)
