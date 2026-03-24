import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import NProgress from 'nprogress'

import { ErrorBoundary } from '@/pages/errors/ErrorBoundary'
import { SiteLayout } from '@/components/shared/SiteLayout'
import { AuthLayout } from '@/pages/auth/AuthLayout'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'

import { LoginPage } from '@/pages/auth/Login'
import { RegisterPage } from '@/pages/auth/Register'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPassword'
import { OTPVerifyPage } from '@/pages/auth/OTPVerify'
import { ResetPasswordPage } from '@/pages/auth/ResetPassword'

import { HomePage } from '@/pages/home/HomePage'
import { BookDetailPage } from '@/pages/book/BookDetail'
import { CartPage } from '@/pages/cart/CartPage'
import { FavoritesPage } from '@/pages/favorites/FavoritesPage'
import { PaymentPage } from '@/pages/payment/PaymentPage'
import { QRPage } from '@/pages/payment/QRPage'
import { PaymentSuccessPage } from '@/pages/payment/PaymentSuccess'
import { PaymentFailedPage } from '@/pages/payment/PaymentFailed'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { AboutPage } from '@/pages/about/AboutPage'
import { ContactPage } from '@/pages/contact/ContactPage'
import { FeedbackPage } from '@/pages/feedback/FeedbackPage'
import { CustomerReviewsPage } from '@/pages/reviews/CustomerReviewsPage'
import { PrintPage } from '@/pages/print/PrintPage'
import { BillingPage } from '@/pages/print/BillingPage'

import { AdminDashboardPage } from '@/pages/admin/AdminDashboard'
import { AdminBooksPage } from '@/pages/admin/AdminBooks'
import { AdminOrdersPage } from '@/pages/admin/AdminOrders'
import { AdminReviewsPage } from '@/pages/admin/AdminReviews'
import { AdminOffersPage } from '@/pages/admin/AdminOffers'
import { AdminUsersPage } from '@/pages/admin/AdminUsers'
import { AdminSettingsPage } from '@/pages/admin/AdminSettings'

import { NotFoundPage } from '@/pages/errors/NotFound'

const PageWrap = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
    {children}
  </motion.div>
)

const Protected = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8">Loading...</div>
  return user ? children : <Navigate to="/login" replace />
}

const AdminOnly = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8">Loading...</div>
  return user?.role === 'admin' ? children : <Navigate to="/home" replace />
}

export default function App() {
  const { theme } = useTheme()
  const location = useLocation()

  useEffect(() => {
    const root = document.documentElement
    const resolved = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme
    root.classList.toggle('dark', resolved === 'dark')
  }, [theme])

  useEffect(() => {
    NProgress.start()
    const timer = setTimeout(() => NProgress.done(), 180)
    return () => clearTimeout(timer)
  }, [location.pathname])

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<PageWrap><LoginPage /></PageWrap>} />
            <Route path="/register" element={<PageWrap><RegisterPage /></PageWrap>} />
            <Route path="/forgot-password" element={<PageWrap><ForgotPasswordPage /></PageWrap>} />
            <Route path="/verify-otp" element={<PageWrap><OTPVerifyPage /></PageWrap>} />
            <Route path="/reset-password" element={<PageWrap><ResetPasswordPage /></PageWrap>} />
          </Route>

          <Route element={<SiteLayout />}>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<PageWrap><HomePage /></PageWrap>} />
            <Route path="/book/:id" element={<PageWrap><BookDetailPage /></PageWrap>} />
            <Route path="/about" element={<PageWrap><AboutPage /></PageWrap>} />
            <Route path="/contact" element={<PageWrap><ContactPage /></PageWrap>} />
            <Route path="/reviews" element={<PageWrap><CustomerReviewsPage /></PageWrap>} />
            <Route path="/favorites" element={<Protected><PageWrap><FavoritesPage /></PageWrap></Protected>} />
            <Route path="/cart" element={<PageWrap><CartPage /></PageWrap>} />
            <Route path="/payment" element={<Protected><PageWrap><PaymentPage /></PageWrap></Protected>} />
            <Route path="/payment/qr" element={<Protected><PageWrap><QRPage /></PageWrap></Protected>} />
            <Route path="/payment/success" element={<Protected><PageWrap><PaymentSuccessPage /></PageWrap></Protected>} />
            <Route path="/payment/failed" element={<Protected><PageWrap><PaymentFailedPage /></PageWrap></Protected>} />
            <Route path="/settings" element={<Protected><PageWrap><SettingsPage /></PageWrap></Protected>} />
            <Route path="/feedback" element={<Protected><PageWrap><FeedbackPage /></PageWrap></Protected>} />
            <Route path="/print" element={<Protected><PageWrap><PrintPage /></PageWrap></Protected>} />
            <Route path="/billing" element={<Protected><PageWrap><BillingPage /></PageWrap></Protected>} />

            <Route path="/admin" element={<AdminOnly><PageWrap><AdminDashboardPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/books" element={<AdminOnly><PageWrap><AdminBooksPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/orders" element={<AdminOnly><PageWrap><AdminOrdersPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/reviews" element={<AdminOnly><PageWrap><AdminReviewsPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/offers" element={<AdminOnly><PageWrap><AdminOffersPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/users" element={<AdminOnly><PageWrap><AdminUsersPage /></PageWrap></AdminOnly>} />
            <Route path="/admin/settings" element={<AdminOnly><PageWrap><AdminSettingsPage /></PageWrap></AdminOnly>} />

            <Route path="*" element={<PageWrap><NotFoundPage /></PageWrap>} />
          </Route>
        </Routes>
      </AnimatePresence>
    </ErrorBoundary>
  )
}
