import { useState } from 'react'

const sample = Array.from({ length: 16 }).map((_, i) => ({
  id: i,
  user: `Reader ${i + 1}`,
  rating: (i % 5) + 1,
  title: 'Atomic Habits',
  text: 'Excellent read with practical insights for daily routines.',
  date: new Date(Date.now() - i * 86400000).toLocaleDateString()
}))

export const CustomerReviewsPage = () => {
  const [sort, setSort] = useState<'newest' | 'highest' | 'lowest'>('newest')
  const [star, setStar] = useState<number | 'all'>('all')
  const [count, setCount] = useState(8)

  const filtered = sample
    .filter((r) => star === 'all' || r.rating === star)
    .sort((a, b) => sort === 'newest' ? Number(new Date(b.date)) - Number(new Date(a.date)) : sort === 'highest' ? b.rating - a.rating : a.rating - b.rating)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2"><select value={sort} onChange={(e) => setSort(e.target.value as any)} className="h-10 rounded border px-3"><option value="newest">Newest</option><option value="highest">Highest</option><option value="lowest">Lowest</option></select><select value={String(star)} onChange={(e) => setStar(e.target.value === 'all' ? 'all' : Number(e.target.value))} className="h-10 rounded border px-3"><option value="all">All stars</option>{[5,4,3,2,1].map((s) => <option key={s} value={s}>{s}★</option>)}</select></div>
      <div className="grid gap-3">{filtered.slice(0, count).map((r) => <article key={r.id} className="rounded-xl border p-4"><div className="flex items-center justify-between"><h3 className="font-semibold">{r.user}</h3><span className="text-sm">{r.rating}★</span></div><p className="text-xs text-black/60 dark:text-white/60">{r.title} • {r.date}</p><p className="mt-2 text-sm">{r.text}</p></article>)}</div>
      {count < filtered.length && <button className="rounded-md border px-4 py-2" onClick={() => setCount((v) => v + 8)}>Load more</button>}
    </div>
  )
}
