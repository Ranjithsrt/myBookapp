import confetti from 'canvas-confetti'
import { CheckCircle2 } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

export const PaymentSuccessPage = () => {
  const [params] = useSearchParams()
  const orderId = params.get('orderId') || ''

  useEffect(() => {
    confetti({ particleCount: 150, spread: 90 })
  }, [])

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl border p-6 text-center">
      <CheckCircle2 className="mx-auto text-green-600" size={64} />
      <h1 className="text-2xl font-bold">Payment Successful!</h1>
      <p>Order ID: {orderId}</p>
      <p>Estimated delivery: {new Date(Date.now() + 7 * 86400000).toDateString()}</p>
      <div className="grid grid-cols-2 gap-2"><Link to="/orders" className="rounded-md border px-3 py-2">View Order</Link><Link to="/home" className="rounded-md bg-black px-3 py-2 text-white">Continue Shopping</Link></div>
    </div>
  )
}
