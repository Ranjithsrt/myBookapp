import { cn } from '@/lib/utils'

export const Badge = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <span className={cn('inline-flex rounded-full border px-2 py-0.5 text-xs', className)}>{children}</span>
)
