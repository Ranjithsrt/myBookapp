import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'

export const useAuth = () => {
  const store = useAuthStore()
  useEffect(() => {
    if (!store.user && !store.loading) {
      void store.fetchMe()
    }
  }, [store])
  return store
}
