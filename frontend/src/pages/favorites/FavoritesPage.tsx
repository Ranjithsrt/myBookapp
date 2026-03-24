import { useFavorites } from '@/hooks/useFavorites'
import { BookCard } from '@/components/shared/BookCard'
import { EmptyState } from '@/components/shared/EmptyState'

export const FavoritesPage = () => {
  const items = useFavorites((s) => s.items)
  return items.length ? (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((book) => <BookCard key={book._id} book={book} />)}</div>
  ) : <EmptyState title="No favorites yet. Browse books!" />
}
