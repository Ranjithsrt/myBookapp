import { XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export const PaymentFailedPage = () => (
  <div className="mx-auto max-w-md space-y-4 rounded-xl border p-6 text-center">
    <XCircle className="mx-auto text-red-600" size={64} />
    <h1 className="text-2xl font-bold">Payment Failed</h1>
    <p className="text-sm">Reason: Network timeout / gateway rejection.</p>
    <div className="grid grid-cols-2 gap-2"><Link to="/payment" className="rounded-md border px-3 py-2">Retry Payment</Link><Link to="/contact" className="rounded-md bg-black px-3 py-2 text-white">Contact Support</Link></div>
  </div>
)
