import { create } from 'zustand'
import api from '@/lib/axios'
import type { User } from '@/types/user.types'

interface AuthState {
  user: User | null
  loading: boolean
  setUser: (user: User | null) => void
  fetchMe: () => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    try {
      set({ loading: true })
      const { data } = await api.get('/api/auth/me')
      set({ user: data.data.user, loading: false })
    } catch {
      set({ user: null, loading: false })
    }
  },
  logout: async () => {
    await api.post('/api/auth/logout')
    set({ user: null })
  }
}))
