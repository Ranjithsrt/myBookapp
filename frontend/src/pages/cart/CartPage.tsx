import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '@/lib/axios'
import { useCart } from '@/hooks/useCart'
import { EmptyState } from '@/components/shared/EmptyState'

export const CartPage = () => {
  const nav = useNavigate()
  const { items, setQty, remove } = useCart()
  const [code, setCode] = useState('')
  const [discount, setDiscount] = useState(0)

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items])
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + tax

  const apply = async () => {
    const { data } = await api.post('/api/orders/apply-coupon', { code, subtotal })
    setDiscount(data.data.discount)
  }

  if (!items.length) return <EmptyState title="Your cart is empty" />

  return (
    <div className="grid gap-6 lg:grid-cols-[65%_35%]">
      <section className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="grid grid-cols-[80px_1fr_auto] gap-3 rounded-xl border border-black/10 p-3 dark:border-white/10">
            <img src={item.images.front || 'https://placehold.co/80x100'} className="h-24 w-20 rounded object-cover" />
            <div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-xs">{item.author} • {item.variant}</p>
              <div className="mt-2 flex w-max items-center gap-2 rounded border px-2"><button onClick={() => setQty(item._id, item.qty - 1)}>-</button><span>{item.qty}</span><button onClick={() => setQty(item._id, item.qty + 1)}>+</button></div>
            </div>
            <div className="text-right">
              <p className="font-mono">INR {item.price * item.qty}</p>
              <button className="text-xs text-red-600" onClick={() => remove(item._id)}>Remove</button>
            </div>
          </div>
        ))}
      </section>

      <aside className="h-max rounded-xl border border-black/10 p-4 dark:border-white/10 lg:sticky lg:top-20">
        <h3 className="mb-3 font-semibold">Order Summary</h3>
        <div className="space-y-1 text-sm"><p className="flex justify-between"><span>Subtotal</span><span>INR {subtotal}</span></p><p className="flex justify-between"><span>Discount</span><span>- INR {discount}</span></p><p className="flex justify-between"><span>Tax (18%)</span><span>INR {tax}</span></p><p className="mt-2 flex justify-between text-base font-semibold"><span>Total</span><span>INR {total}</span></p></div>
        <div className="mt-4 flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value)} className="h-10 flex-1 rounded-md border border-black/20 px-3" placeholder="Coupon" /><button className="rounded-md border px-3" onClick={() => void apply()}>Apply</button></div>
        <button className="mt-4 w-full rounded-md bg-black py-2 text-white" onClick={() => nav('/payment')}>Proceed to Checkout</button>
        <Link to="/home" className="mt-2 block text-center text-xs underline">Continue shopping</Link>
      </aside>
    </div>
  )
}
