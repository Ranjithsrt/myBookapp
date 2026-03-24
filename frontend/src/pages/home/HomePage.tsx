import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '@/lib/axios'
import { BookCard } from '@/components/shared/BookCard'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { useDebounce } from '@/hooks/useDebounce'

export const HomePage = () => {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const debounced = useDebounce(search, 300)

  const query = useMemo(() => ({
    category: params.getAll('category').join(','),
    author: params.getAll('author').join(','),
    variant: params.getAll('variant').join(','),
    language: params.getAll('language').join(','),
    priceMin: params.get('priceMin') || '0',
    priceMax: params.get('priceMax') || '5000',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page') || 1),
    limit: 12,
    search: debounced
  }), [params, debounced])

  const { data, isLoading } = useQuery({
    queryKey: ['books', query],
    queryFn: async () => {
      const res = await api.get('/api/books', { params: query })
      return res.data.data
    }
  })

  const books = data?.books || []
  const total = data?.pagination?.total || 0

  return (
    <div className="grid gap-6 lg:grid-cols-[30%_70%]">
      <aside className="h-max rounded-xl border border-black/10 bg-card p-4 dark:border-white/10 lg:sticky lg:top-20">
        <h3 className="mb-3 font-semibold">Filters</h3>
        <input value={search} onChange={(e) => setSearch(e.target.value)} className="mb-3 h-10 w-full rounded-md border border-black/20 bg-transparent px-3" placeholder="Search" />
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setParams((prev) => { const next = new URLSearchParams(prev); e.target.checked ? next.append('category', 'Fiction') : next.delete('category'); return next })} />Fiction</label>
          <label className="flex items-center gap-2"><input type="checkbox" />Hardcover</label>
          <label className="flex items-center gap-2"><input type="checkbox" />English</label>
        </div>
        <button className="mt-4 w-full rounded-md border border-black/20 py-2 text-sm" onClick={() => setParams({})}>Clear All Filters</button>
      </aside>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">Showing {books.length} of {total} books</p>
          <select value={String(query.sort)} onChange={(e) => setParams((prev) => { const next = new URLSearchParams(prev); next.set('sort', e.target.value); return next })} className="h-10 rounded-md border border-black/20 bg-transparent px-3 text-sm">
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="topRated">Top Rated</option>
          </select>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : books.length ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{books.map((book: any) => <BookCard key={book._id} book={book} />)}</div>
            <button className="mx-auto mt-6 block rounded-md border border-black/20 px-4 py-2 text-sm" onClick={() => setParams((prev) => { const next = new URLSearchParams(prev); next.set('page', String(query.page + 1)); return next })}>Load More</button>
          </>
        ) : (
          <EmptyState title="No books match your filters" />
        )}
      </section>
    </div>
  )
}
