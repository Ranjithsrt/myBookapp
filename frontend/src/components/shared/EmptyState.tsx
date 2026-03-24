import { BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

export const EmptyState = ({ title, actionLabel = 'Browse Books', actionTo = '/home' }: { title: string; actionLabel?: string; actionTo?: string }) => (
  <div className="rounded-xl border border-dashed border-black/30 p-8 text-center dark:border-white/30">
    <BookOpen className="mx-auto mb-3" />
    <p className="mb-4 text-sm">{title}</p>
    <Link to={actionTo} className="rounded-md bg-black px-4 py-2 text-sm text-white dark:bg-white dark:text-black">{actionLabel}</Link>
  </div>
)
