import { AlertTriangle } from 'lucide-react'

export const Alert = ({ title, description }: { title: string; description: string }) => (
  <div className="rounded-lg border border-amber-400/50 bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100">
    <div className="flex items-start gap-2">
      <AlertTriangle size={16} className="mt-0.5" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm">{description}</p>
      </div>
    </div>
  </div>
)
