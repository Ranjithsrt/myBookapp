import { create } from 'zustand'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: (localStorage.getItem('bookstore_theme') as Theme) || 'system',
  setTheme: (theme) => {
    localStorage.setItem('bookstore_theme', theme)
    set({ theme })
  }
}))
