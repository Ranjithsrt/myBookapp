import { Star } from 'lucide-react'

export const StarRating = ({ value }: { value: number }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < Math.round(value) ? 'fill-current' : ''} />)}
    <span className="text-xs">{value.toFixed(1)}</span>
  </div>
)
