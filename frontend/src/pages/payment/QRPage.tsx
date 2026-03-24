import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '@/lib/axios'

export const QRPage = () => {
  const [params] = useSearchParams()
  const orderId = params.get('orderId') || ''
  const [seconds, setSeconds] = useState(300)
  const [uri, setUri] = useState('')

  useEffect(() => {
    void (async () => {
      const { data } = await api.post('/api/payment/create', { orderId, method: 'UPI' })
      setUri(data.data.upiUri)
    })()
  }, [orderId])

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(timer)
  }, [])

  const remaining = useMemo(() => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, [seconds])

  const verify = async () => {
    await api.post('/api/payment/verify', { orderId, success: true })
    window.location.href = `/payment/success?orderId=${orderId}`
  }

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl border p-6 text-center">
      <h1 className="text-2xl font-bold">UPI QR Payment</h1>
      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(uri || 'upi://pay')}`} className="mx-auto h-64 w-64" />
      <p className="text-sm">QR expires in {remaining}</p>
      <button className="w-full rounded-md bg-black py-2 text-white" onClick={() => void verify()}>I have paid</button>
    </div>
  )
}
