import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import api from '@/lib/axios'

const schema = z.object({ email: z.email() })

type FormData = z.infer<typeof schema>

export const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormData) => {
    await api.post('/api/auth/forgot-password', values)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="space-y-3 text-center">
        <Mail className="mx-auto animate-bounce" />
        <h2 className="text-2xl font-bold">Check your inbox</h2>
        <p className="text-sm text-gray-600">We sent OTP and reset instructions to your email.</p>
      </div>
    )
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-2xl font-bold">Forgot Password</h2>
      <input {...register('email')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Email" />
      {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
      <button className="h-10 w-full rounded-md bg-black text-white" disabled={isSubmitting}>Send Reset Link</button>
    </form>
  )
}
