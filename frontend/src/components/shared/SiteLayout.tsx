import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { ScrollTopButton } from '@/components/shared/ScrollTopButton'
import { ChatBotWidget } from '@/components/bot/ChatBotWidget'
import { WhatsAppButton } from '@/components/shared/WhatsAppButton'

export const SiteLayout = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Navbar />
    <main className="mx-auto max-w-7xl px-4 py-6">
      <Outlet />
    </main>
    <Footer />
    <ScrollTopButton />
    <WhatsAppButton />
    <ChatBotWidget />
  </div>
)
