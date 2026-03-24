import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn('h-10 w-full rounded-md border border-black/20 dark:border-white/20 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/30 dark:focus:ring-white/30 font-mono', className)} {...props} />
))
Input.displayName = 'Input'
