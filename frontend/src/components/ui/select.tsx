import { ReactNode } from 'react'

export const Select = ({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: ReactNode }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-md border border-black/20 dark:border-white/20 bg-transparent px-3 text-sm font-mono">
    {children}
  </select>
)
