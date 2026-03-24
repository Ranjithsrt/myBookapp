import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useCart } from '@/hooks/useCart'
import { useFavorites } from '@/hooks/useFavorites'
import api from '@/lib/axios'
import { Badge } from '@/components/ui/badge'
import { StarRating } from '@/components/shared/StarRating'

export const BookDetailPage = () => {
  const { id = '' } = useParams()
  const add = useCart((s) => s.add)
  const toggle = useFavorites((s) => s.toggle)
  const [qty, setQty] = useState(1)

  const { data } = useQuery({
    queryKey: ['book', id],
    queryFn: async () => {
      const res = await api.get(`/api/books/${id}`)
      return res.data.data
    }
  })

  const book = data?.book
  if (!book) return <p>Loading...</p>

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid grid-cols-3 gap-3">
          {[book.images.front, book.images.inside, book.images.back].map((src: string, idx: number) => (
            <img key={idx} src={src || 'https://placehold.co/300x420'} className="h-72 w-full rounded-lg object-cover" />
          ))}
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{book.title}</h1>
          <button className="text-sm underline">{book.author}</button>
          <div className="flex flex-wrap gap-2"><Badge>{book.genre[0]}</Badge><Badge>{book.language[0]}</Badge><Badge>Paperback</Badge></div>
          <p className="text-3xl font-bold">INR {book.price}</p>
          <Badge className="border-green-500 text-green-600">In Stock</Badge>
          <StarRating value={book.averageRating || 4.5} />
          <div className="flex w-max items-center gap-3 rounded-md border px-3 py-1"><button onClick={() => setQty((v) => Math.max(1, v - 1))}>-</button><span>{qty}</span><button onClick={() => setQty((v) => v + 1)}>+</button></div>
          <div className="grid gap-2 sm:grid-cols-2"><button className="rounded-md bg-black px-4 py-2 text-white" onClick={() => add(book, 'Paperback')}>Add to Cart</button><button className="rounded-md border px-4 py-2" onClick={() => toggle(book)}>Add to Favorites</button></div>
          <dl className="grid grid-cols-2 gap-2 text-sm"><dt>Publisher</dt><dd>{book.publisher || 'BookStore Press'}</dd><dt>ISBN</dt><dd>{book.isbn || 'N/A'}</dd><dt>Pages</dt><dd>{book.pages || '320'}</dd><dt>Publish Date</dt><dd>{new Date(book.publishDate || Date.now()).toLocaleDateString()}</dd></dl>
          <p className="text-sm text-black/70 dark:text-white/70">{book.description}</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Book Trailer</h2>
        <div className="aspect-video overflow-hidden rounded-lg"><iframe className="h-full w-full" src={book.youtubeLink || 'https://www.youtube.com/embed/dQw4w9WgXcQ'} allowFullScreen /></div>
      </section>
    </div>
  )
}
