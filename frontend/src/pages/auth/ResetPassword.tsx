import { useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/axios'

const schema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string()
}).refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords must match' })

type FormData = z.infer<typeof schema>

export const ResetPasswordPage = () => {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const nav = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })
  const score = [/[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/, /.{8,}/].filter((r) => r.test(watch('password', ''))).length

  const onSubmit = async (values: FormData) => {
    await api.post('/api/auth/reset-password', { token, password: values.password })
    nav('/login')
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-2xl font-bold">Reset Password</h2>
      <input type="password" {...register('password')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="New Password" />
      <div className="h-2 rounded bg-gray-200"><div className="h-2 rounded bg-black" style={{ width: `${(score / 4) * 100}%` }} /></div>
      <input type="password" {...register('confirmPassword')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Confirm Password" />
      {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>}
      <button className="h-10 w-full rounded-md bg-black text-white" disabled={isSubmitting}>Reset Password</button>
    </form>
  )
}
