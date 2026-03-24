import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/components/forms/FormField'

const schema = z.object({ email: z.email(), password: z.string().min(6) })
type Data = z.infer<typeof schema>

export const LoginForm = ({ onSubmit }: { onSubmit: (d: Data) => Promise<void> }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<Data>({ resolver: zodResolver(schema) })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <FormField<Data> label="Email" name="email" register={register} error={errors.email?.message} />
      <FormField<Data> label="Password" name="password" type="password" register={register} error={errors.password?.message} />
      <button className="rounded-md bg-black px-4 py-2 text-white">Sign In</button>
    </form>
  )
}
