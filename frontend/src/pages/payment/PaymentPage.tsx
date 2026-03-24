import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import api from '@/lib/axios'
import { useCart } from '@/hooks/useCart'

const schema = z.object({
  name: z.string().min(2),
  email: z.email(),
  phone: z.string().min(10),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(4),
  country: z.string().min(2)
})

type FormData = z.infer<typeof schema>

export const PaymentPage = () => {
  const nav = useNavigate()
  const items = useCart((s) => s.items)
  const clear = useCart((s) => s.clear)
  const [method, setMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'COD'>('UPI')
  const [upiId, setUpiId] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const submit = async (values: FormData) => {
    const orderRes = await api.post('/api/orders', {
      items: items.map((i) => ({ book: i._id, variant: i.variant, qty: i.qty })),
      shippingAddress: values,
      paymentMethod: method
    })

    const order = orderRes.data.data.order

    if (method === 'UPI') {
      await api.post('/api/payment/create', { orderId: order._id, method: 'UPI', upiId })
      nav(`/payment/qr?orderId=${order._id}`)
      return
    }

    if (method === 'COD') {
      await api.post('/api/payment/verify', { orderId: order._id, success: true })
      clear()
      nav(`/payment/success?orderId=${order._id}`)
      return
    }

    await api.post('/api/payment/verify', { orderId: order._id, success: true })
    clear()
    nav(`/payment/success?orderId=${order._id}`)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="space-y-3" onSubmit={handleSubmit(submit)}>
        <h1 className="text-2xl font-bold">Checkout</h1>
        <input {...register('name')} className="h-10 w-full rounded-md border px-3" placeholder="Full Name" />
        <input {...register('email')} className="h-10 w-full rounded-md border px-3" placeholder="Email" />
        <input {...register('phone')} className="h-10 w-full rounded-md border px-3" placeholder="Phone" />
        <input {...register('line1')} className="h-10 w-full rounded-md border px-3" placeholder="Address Line 1" />
        <input {...register('line2')} className="h-10 w-full rounded-md border px-3" placeholder="Address Line 2" />
        <div className="grid grid-cols-2 gap-3"><input {...register('city')} className="h-10 rounded-md border px-3" placeholder="City" /><input {...register('state')} className="h-10 rounded-md border px-3" placeholder="State" /></div>
        <div className="grid grid-cols-2 gap-3"><input {...register('pincode')} className="h-10 rounded-md border px-3" placeholder="Pincode" /><input {...register('country')} className="h-10 rounded-md border px-3" placeholder="Country" /></div>
        {(Object.values(errors)[0]?.message as string | undefined) && <p className="text-xs text-red-600">Please complete all fields correctly.</p>}

        <div className="rounded-lg border p-3">
          <p className="mb-2 font-semibold">Payment Method</p>
          <div className="flex flex-wrap gap-2 text-sm">
            {(['UPI', 'Card', 'NetBanking', 'COD'] as const).map((m) => <button key={m} type="button" className={`rounded border px-3 py-1 ${method === m ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`} onClick={() => setMethod(m)}>{m}</button>)}
          </div>
          {method === 'UPI' && <input value={upiId} onChange={(e) => setUpiId(e.target.value)} className="mt-3 h-10 w-full rounded-md border px-3" placeholder="UPI ID" />}
          {method === 'Card' && <div className="mt-3 grid gap-2"><input className="h-10 rounded-md border px-3" placeholder="Card Number" /><div className="grid grid-cols-2 gap-2"><input className="h-10 rounded-md border px-3" placeholder="MM/YY" /><input className="h-10 rounded-md border px-3" placeholder="CVV" /></div></div>}
          {method === 'NetBanking' && <select className="mt-3 h-10 w-full rounded-md border px-3"><option>Choose bank</option><option>HDFC</option><option>SBI</option></select>}
        </div>

        <button disabled={isSubmitting} className="h-10 w-full rounded-md bg-black text-white">{method === 'UPI' ? 'Show QR Code' : 'Pay Now'}</button>
      </form>
      <div className="rounded-xl border p-4">
        <h3 className="font-semibold">Order Preview</h3>
        <p className="text-sm text-black/70 dark:text-white/70">{items.length} items ready for checkout.</p>
      </div>
    </div>
  )
}
