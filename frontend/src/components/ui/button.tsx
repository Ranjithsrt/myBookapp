import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'danger'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'default', ...props }, ref) => {
  const style = {
    default: 'bg-black text-white dark:bg-white dark:text-black hover:opacity-90',
    outline: 'border border-black/20 dark:border-white/20 bg-transparent',
    ghost: 'bg-transparent hover:bg-black/5 dark:hover:bg-white/10',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }[variant]

  return <button ref={ref} className={cn('inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition', style, className)} {...props} />
})
Button.displayName = 'Button'
