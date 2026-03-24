import { create } from 'zustand'
import type { Book } from '@/types/book.types'

interface FavoritesState {
  items: Book[]
  toggle: (book: Book) => void
}

export const useFavoritesStore = create<FavoritesState>((set) => ({
  items: [],
  toggle: (book) => set((s) => {
    const exists = s.items.some((x) => x._id === book._id)
    return { items: exists ? s.items.filter((x) => x._id !== book._id) : [...s.items, book] }
  })
}))
