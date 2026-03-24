import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/components/forms/FormField'

const schema = z.object({ name: z.string().min(2), email: z.email(), password: z.string().min(8), confirmPassword: z.string() }).refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })
type Data = z.infer<typeof schema>

export const RegisterForm = ({ onSubmit }: { onSubmit: (d: Data) => Promise<void> }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<Data>({ resolver: zodResolver(schema) })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <FormField<Data> label="Name" name="name" register={register} error={errors.name?.message} />
      <FormField<Data> label="Email" name="email" register={register} error={errors.email?.message} />
      <FormField<Data> label="Password" name="password" type="password" register={register} error={errors.password?.message} />
      <FormField<Data> label="Confirm Password" name="confirmPassword" type="password" register={register} error={errors.confirmPassword?.message} />
      <button className="rounded-md bg-black px-4 py-2 text-white">Create Account</button>
    </form>
  )
}
