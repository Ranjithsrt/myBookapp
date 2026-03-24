import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/lib/axios'

export const OTPVerifyPage = () => {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [email, setEmail] = useState('')
  const [seconds, setSeconds] = useState(120)
  const navigate = useNavigate()

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const otp = digits.join('')

  const submit = async () => {
    await api.post('/api/auth/verify-otp', { email, otp })
    navigate('/reset-password')
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Verify OTP</h2>
      <input value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 w-full rounded-md border border-gray-300 px-3" placeholder="Email" />
      <div className="grid grid-cols-6 gap-2">{digits.map((d, i) => <input key={i} maxLength={1} value={d} onChange={(e) => setDigits((prev) => prev.map((x, idx) => (idx === i ? e.target.value.replace(/\D/g, '') : x)))} className="h-12 rounded-md border border-gray-300 text-center text-lg font-mono" />)}</div>
      <p className="text-sm">{seconds > 0 ? `Resend OTP in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'You can resend OTP now'}</p>
      <button onClick={() => void submit()} className="h-10 w-full rounded-md bg-black text-white">Verify OTP</button>
    </div>
  )
}
