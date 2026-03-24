import { Link, NavLink } from 'react-router-dom'
import { Heart, Moon, ShoppingCart, Sun } from 'lucide-react'
import { useCart } from '@/hooks/useCart'
import { useFavorites } from '@/hooks/useFavorites'
import { useTheme } from '@/hooks/useTheme'
import { useLanguage } from '@/hooks/useLanguage'

export const Navbar = () => {
  const cartCount = useCart((s) => s.items.reduce((a, b) => a + b.qty, 0))
  const favCount = useFavorites((s) => s.items.length)
  const { theme, setTheme } = useTheme()
  const { language, setLanguage } = useLanguage()

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-background/90 backdrop-blur dark:border-white/10">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/home" className="font-display text-lg font-bold">BookStore</Link>
        <input className="hidden h-10 flex-1 rounded-md border border-black/20 bg-transparent px-3 text-sm md:block" placeholder="Search books..." />
        <nav className="ml-auto flex items-center gap-2 text-sm">
          <NavLink to="/favorites" className="relative rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/10"><Heart size={18} /><span className="absolute -right-1 -top-1 rounded-full bg-black px-1.5 text-[10px] text-white dark:bg-white dark:text-black">{favCount}</span></NavLink>
          <NavLink to="/cart" className="relative rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/10"><ShoppingCart size={18} /><span className="absolute -right-1 -top-1 rounded-full bg-black px-1.5 text-[10px] text-white dark:bg-white dark:text-black">{cartCount}</span></NavLink>
          <select value={language} onChange={(e) => void setLanguage(e.target.value)} className="rounded-md border border-black/20 bg-transparent px-2 py-1 text-xs dark:border-white/20"><option value="en">EN</option><option value="ta">TA</option><option value="hi">HI</option><option value="te">TE</option><option value="ml">ML</option></select>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/10" aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </nav>
      </div>
    </header>
  )
}
