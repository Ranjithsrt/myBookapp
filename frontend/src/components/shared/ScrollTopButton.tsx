import { ChevronUp } from 'lucide-react'
import { useEffect, useState } from 'react'

export const ScrollTopButton = () => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 300)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!show) return null

  return (
    <button className="fixed bottom-20 right-4 z-40 rounded-full bg-black p-3 text-white dark:bg-white dark:text-black" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <ChevronUp size={18} />
    </button>
  )
}
