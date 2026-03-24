import { useState } from 'react'
import { Bot, Send, X } from 'lucide-react'
import api from '@/lib/axios'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const ChatBotWidget = () => {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi, I am BookBot. Ask me for recommendations, orders, or policies.' }
  ])

  const send = async (text: string) => {
    if (!text.trim()) return
    const next = [...messages, { role: 'user' as const, content: text }]
    setMessages(next)
    setInput('')
    setLoading(true)
    try {
      const payload = next.map((m) => ({ role: m.role, content: m.content }))
      const { data } = await api.post('/api/bot', { messages: payload })
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.text }])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, BookBot is unavailable right now.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button className="fixed bottom-4 right-4 z-50 rounded-full bg-black p-4 text-white dark:bg-white dark:text-black" onClick={() => setOpen((v) => !v)}>
        {open ? <X size={18} /> : <Bot size={18} />}
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[560px] w-[min(400px,calc(100vw-2rem))] flex-col rounded-xl border border-black/20 bg-background shadow-2xl dark:border-white/20">
          <div className="border-b border-black/10 p-3 dark:border-white/10">
            <p className="font-semibold">BookBot</p>
            <p className="text-xs text-black/70 dark:text-white/70">Ask me anything about books</p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={`${m.role}-${i}`} className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'ml-auto bg-black text-white dark:bg-white dark:text-black' : 'bg-black/10 dark:bg-white/10'}`}>
                {m.content}
              </div>
            ))}
            {loading && <div className="w-16 rounded-lg bg-black/10 px-3 py-2 text-sm dark:bg-white/10">...</div>}
          </div>

          <div className="border-t border-black/10 p-3 dark:border-white/10">
            <div className="mb-2 flex gap-2 text-xs">
              <button onClick={() => void send('Recommend a book')} className="rounded border px-2 py-1">Recommend</button>
              <button onClick={() => void send('Track my order')} className="rounded border px-2 py-1">Track order</button>
              <button onClick={() => void send('Return policy')} className="rounded border px-2 py-1">Return policy</button>
            </div>
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} className="h-10 flex-1 rounded-md border border-black/20 bg-transparent px-3 text-sm" placeholder="Type your message" onKeyDown={(e) => e.key === 'Enter' && void send(input)} />
              <button className="rounded-md bg-black px-3 text-white dark:bg-white dark:text-black" onClick={() => void send(input)}><Send size={16} /></button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
