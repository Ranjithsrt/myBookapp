import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  email: z.email(),
  password: z.string().min(6),
  remember: z.boolean().optional()
})

type FormData = z.infer<typeof schema>

export const LoginPage = () => {
  const nav = useNavigate()
  const [show, setShow] = useState(false)
  const setUser = useAuthStore((s) => s.setUser)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { remember: true } })

  const onSubmit = async (values: FormData) => {
    const { data } = await api.post('/api/auth/login', values)
    setUser(data.data.user)
    nav('/home')
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="text-2xl font-bold">Sign In</h2>
      <div><input {...register('email')} className="h-10 w-full rounded-md border border-gray-300 px-3 font-mono" placeholder="Email" />{errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}</div>
      <div className="relative"><input {...register('password')} type={show ? 'text' : 'password'} className="h-10 w-full rounded-md border border-gray-300 px-3 pr-10 font-mono" placeholder="Password" /><button type="button" className="absolute right-2 top-2" onClick={() => setShow((v) => !v)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>{errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}</div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('remember')} />Remember me</label>
      <button className="h-10 w-full rounded-md bg-black text-white" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Sign In'}</button>
      <div className="text-center text-sm text-gray-500">or continue with</div>
      <div className="grid grid-cols-3 gap-2 text-xs"><a className="rounded border px-2 py-2 text-center" href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/google`}>Google</a><a className="rounded border px-2 py-2 text-center" href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/facebook`}>Facebook</a><a className="rounded border px-2 py-2 text-center" href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/instagram`}>Instagram</a></div>
      <div className="text-sm">Don't have an account? <Link to="/register" className="font-semibold underline">Register</Link></div>
      <Link to="/forgot-password" className="block text-sm underline">Forgot password?</Link>
    </form>
  )
}
