import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/axios'

const schema = z.object({
  name: z.string().min(2),
  email: z.email(),
  subject: z.enum(['General', 'Order Issue', 'Technical', 'Partnership', 'Other']),
  message: z.string().min(20)
})

type FormData = z.infer<typeof schema>

export const ContactPage = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { subject: 'General' } })

  const onSubmit = async (values: FormData) => {
    await api.post('/api/contact', values)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border p-5">
        <h1 className="text-2xl font-bold">Contact Us</h1>
        <div className="mt-4 space-y-2 text-sm"><p>Address: Chennai, Tamil Nadu</p><p>Phone: +91 90000 00000</p><p>Email: support@bookstore.com</p><p>Hours: Mon-Sat, 9AM - 8PM</p></div>
      </section>

      <section className="rounded-xl border p-5">
        {isSubmitSuccessful ? <p className="rounded bg-green-100 p-3 text-sm text-green-700">Message sent successfully.</p> : null}
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <input {...register('name')} className="h-10 w-full rounded-md border px-3" placeholder="Full Name" />
          <input {...register('email')} className="h-10 w-full rounded-md border px-3" placeholder="Email" />
          <select {...register('subject')} className="h-10 w-full rounded-md border px-3"><option>General</option><option>Order Issue</option><option>Technical</option><option>Partnership</option><option>Other</option></select>
          <textarea {...register('message')} className="min-h-32 w-full rounded-md border px-3 py-2" placeholder="Message" />
          {(errors.name || errors.email || errors.message) && <p className="text-xs text-red-600">Please fill all required fields correctly.</p>}
          <button disabled={isSubmitting} className="rounded-md bg-black px-4 py-2 text-white">Submit</button>
        </form>
      </section>
    </div>
  )
}
