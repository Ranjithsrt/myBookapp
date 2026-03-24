import { create } from 'zustand'
import type { Book } from '@/types/book.types'

interface CartItem extends Book {
  qty: number
  variant: string
}

interface CartState {
  items: CartItem[]
  add: (book: Book, variant: string) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  add: (book, variant) => set((s) => {
    const existing = s.items.find((x) => x._id === book._id && x.variant === variant)
    if (existing) {
      return {
        items: s.items.map((x) => (x._id === book._id && x.variant === variant ? { ...x, qty: x.qty + 1 } : x))
      }
    }
    return { items: [...s.items, { ...book, qty: 1, variant }] }
  }),
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x._id !== id) })),
  setQty: (id, qty) => set((s) => ({ items: s.items.map((x) => (x._id === id ? { ...x, qty: Math.max(1, qty) } : x)) })),
  clear: () => set({ items: [] })
}))
