import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Book } from '@/types/book.types'
import { currency } from '@/lib/utils'
import { useFavorites } from '@/hooks/useFavorites'
import { useCart } from '@/hooks/useCart'

export const BookCard = ({ book }: { book: Book }) => {
  const toggle = useFavorites((s) => s.toggle)
  const favorites = useFavorites((s) => s.items)
  const add = useCart((s) => s.add)
  const active = favorites.some((x) => x._id === book._id)

  return (
    <motion.div whileHover={{ y: -4 }} className="rounded-xl border border-black/10 bg-card p-3 dark:border-white/10">
      <Link to={`/book/${book._id}`} className="block overflow-hidden rounded-lg">
        <img src={book.images?.front || 'https://placehold.co/300x420'} alt={book.title} className="h-56 w-full object-cover" loading="lazy" />
      </Link>
      <div className="mt-3 space-y-2">
        <h3 className="line-clamp-1 font-semibold">{book.title}</h3>
        <p className="text-sm text-black/70 dark:text-white/70">{book.author}</p>
        <p className="font-mono text-sm">{currency(book.price)}</p>
        <div className="flex gap-2">
          <button className="flex-1 rounded-md bg-black px-3 py-2 text-sm text-white dark:bg-white dark:text-black" onClick={() => add(book, 'Paperback')}>Add to Cart</button>
          <button className={`rounded-md border px-2 ${active ? 'border-red-500 text-red-500' : 'border-black/20 dark:border-white/20'}`} onClick={() => toggle(book)}><Heart size={16} fill={active ? 'currentColor' : 'none'} /></button>
        </div>
      </div>
    </motion.div>
  )
}
