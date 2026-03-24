export const StatCard = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-xl border p-4"><p className="text-sm text-black/70 dark:text-white/70">{label}</p><p className="text-2xl font-bold">{value}</p></div>
)
