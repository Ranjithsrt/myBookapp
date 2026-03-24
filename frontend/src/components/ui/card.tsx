import { cn } from '@/lib/utils'

export const Card = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn('rounded-xl border border-black/10 dark:border-white/10 bg-card p-4', className)}>{children}</div>
)
