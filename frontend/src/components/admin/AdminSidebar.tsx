import { Link, useLocation } from 'react-router-dom'

const links = [
  ['Dashboard', '/admin'],
  ['Books', '/admin/books'],
  ['Orders', '/admin/orders'],
  ['Reviews', '/admin/reviews'],
  ['Users', '/admin/users'],
  ['Offers', '/admin/offers'],
  ['Settings', '/admin/settings']
] as const

export const AdminSidebar = () => {
  const { pathname } = useLocation()
  return (
    <aside className="w-full max-w-56 space-y-2 rounded-xl border border-white/10 bg-black p-3 text-white">
      {links.map(([label, to]) => <Link key={to} to={to} className={`block rounded px-3 py-2 text-sm ${pathname === to ? 'bg-white text-black' : 'hover:bg-white/10'}`}>{label}</Link>)}
    </aside>
  )
}
