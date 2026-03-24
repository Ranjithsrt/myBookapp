import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import api from '@/lib/axios'

const schema = z.object({
  experience: z.number().min(1).max(5),
  loved: z.array(z.string()).min(1),
  improve: z.string().min(10),
  recommend: z.boolean()
})

type FormData = z.infer<typeof schema>

const tags = ['Fast delivery', 'Book quality', 'UI experience', 'Offers']

export const FeedbackPage = () => {
  const [selected, setSelected] = useState<string[]>([])
  const [stars, setStars] = useState(5)
  const [thankYou, setThankYou] = useState(false)

  const { register, handleSubmit, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { experience: 5, loved: [], improve: '', recommend: true }
  })

  const toggle = (tag: string) => {
    const next = selected.includes(tag) ? selected.filter((x) => x !== tag) : [...selected, tag]
    setSelected(next)
    setValue('loved', next)
  }

  const submit = async (values: FormData) => {
    await api.post('/api/feedback', values)
    setThankYou(true)
  }

  if (thankYou) return <div className="rounded-xl border p-8 text-center"><h1 className="text-2xl font-bold">Thank you for your feedback!</h1></div>

  return (
    <form className="mx-auto max-w-2xl space-y-4" onSubmit={handleSubmit(submit)}>
      <h1 className="text-2xl font-bold">Share Feedback</h1>
      <div>
        <p className="mb-2 text-sm">Overall experience</p>
        <div className="flex gap-2">{Array.from({ length: 5 }).map((_, i) => <button key={i} type="button" onClick={() => { const val = i + 1; setStars(val); setValue('experience', val) }} className={`h-9 w-9 rounded-full border ${i < stars ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`}>{i + 1}</button>)}</div>
      </div>
      <div>
        <p className="mb-2 text-sm">What did you love?</p>
        <div className="flex flex-wrap gap-2">{tags.map((tag) => <button type="button" key={tag} onClick={() => toggle(tag)} className={`rounded-full border px-3 py-1 text-sm ${selected.includes(tag) ? 'bg-black text-white dark:bg-white dark:text-black' : ''}`}>{tag}</button>)}</div>
      </div>
      <textarea {...register('improve')} className="min-h-28 w-full rounded-md border px-3 py-2" placeholder="What can we improve?" />
      <div className="flex items-center gap-3 text-sm"><span>Would you recommend?</span><label className="flex items-center gap-1"><input type="radio" {...register('recommend', { value: true })} />Yes</label><label className="flex items-center gap-1"><input type="radio" {...register('recommend', { value: false })} />No</label></div>
      <button className="rounded-md bg-black px-4 py-2 text-white">Submit Feedback</button>
    </form>
  )
}
