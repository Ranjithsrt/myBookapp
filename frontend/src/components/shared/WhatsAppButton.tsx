import { MessageCircle } from 'lucide-react'

export const WhatsAppButton = () => {
  const phone = import.meta.env.VITE_WHATSAPP_NUMBER || '+911234567890'
  const text = encodeURIComponent(import.meta.env.VITE_WHATSAPP_MESSAGE || 'Hello BookStore, I need help')
  return (
    <a href={`https://wa.me/${phone.replace('+', '')}?text=${text}`} target="_blank" rel="noreferrer" className="fixed bottom-4 left-4 z-50 rounded-full bg-green-500 p-3 text-white shadow-lg" title="Chat with us on WhatsApp">
      <MessageCircle size={20} />
    </a>
  )
}
