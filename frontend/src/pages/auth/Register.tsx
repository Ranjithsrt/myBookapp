import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/axios'

const schema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/),
  confirmPassword: z.string(),
  terms: z.literal(true)
}).refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords must match' })

type FormData = z.infer<typeof schema>

export const RegisterPage = () => {
  const nav = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const pass = watch('password', '')
  const score = [/[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/, /.{8,}/].filter((r) => r.test(pass)).length

  const onSubmit = async (values: FormData) => {
    await api.post('/api/auth/register', values)
    nav('/login')
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-2xl font-bold">Create Account</h2>
      <input {...register('name')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Full Name" />
      {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
      <input {...register('email')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Email" />
      {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
      <input {...register('password')} type="password" className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Password" />
      <div className="h-2 rounded bg-gray-200"><div className="h-2 rounded bg-black" style={{ width: `${(score / 4) * 100}%` }} /></div>
      <input {...register('confirmPassword')} type="password" className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Confirm Password" />
      {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('terms')} />I agree to Terms & Conditions</label>
      {errors.terms && <p className="text-xs text-red-600">Accept terms to continue</p>}
      <button className="h-10 w-full rounded-md bg-black text-white" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create Account'}</button>
      <div className="grid grid-cols-3 gap-2 text-xs"><a className="rounded border px-2 py-2 text-center" href="#">Google</a><a className="rounded border px-2 py-2 text-center" href="#">Facebook</a><a className="rounded border px-2 py-2 text-center" href="#">Instagram</a></div>
      <p className="text-sm">Already have an account? <Link to="/login" className="font-semibold underline">Sign In</Link></p>
    </form>
  )
}
