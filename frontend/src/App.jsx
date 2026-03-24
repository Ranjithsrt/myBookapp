import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { I18nextProvider } from "react-i18next";
import i18n from "./utils/i18n";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./hooks/useAuth";
import { Layout } from "./components/Layout";

// Pages
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { HomePage } from "./pages/HomePage";
import { BookDetailsPage } from "./pages/BookDetailsPage";
import { CartPage } from "./pages/CartPage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { ProfilePage } from "./pages/ProfilePage";
import { OrdersPage } from "./pages/OrdersPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SettingsPage } from "./pages/SettingsPage";
import { PaymentPage } from "./pages/PaymentPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { VerifyOtpPage } from "./pages/VerifyOtpPage";
import { BillingPage } from "./pages/BillingPage";

import "./styles/globals.css";

const ADMIN_EMAIL_ALLOWLIST = new Set([
  "admin@mybookapp.com",
  "ranjith201099@gmail.com",
]);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const normalizedEmail = (user?.email || "").toLowerCase();
  const isAllowedAdminEmail = ADMIN_EMAIL_ALLOWLIST.has(normalizedEmail);

  if (loading) {
    return null;
  }

  if (!isAuthenticated || user?.role !== "admin" || !isAllowedAdminEmail) {
    return <Navigate to="/login" />;
  }

  return children;
};

import ErrorBoundary from "./components/ErrorBoundary";
import { ToastProvider } from "./components/Toast";

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <I18nextProvider i18n={i18n}>
          <ToastProvider>
            <ThemeProvider>
              <BrowserRouter
                future={{
                  v7_startTransition: true,
                  v7_relativeSplatPath: true,
                }}
              >
                <Routes>
                  {/* Public Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                  <Route path="/verify-otp" element={<VerifyOtpPage />} />

                  {/* Main Routes with Layout */}
                  <Route
                    path="/"
                    element={
                      <Layout>
                        <HomePage />
                      </Layout>
                    }
                  />
                  <Route
                    path="/book/:id"
                    element={
                      <Layout>
                        <BookDetailsPage />
                      </Layout>
                    }
                  />
                  <Route
                    path="/about"
                    element={
                      <Layout>
                        <AboutPage />
                      </Layout>
                    }
                  />
                  <Route
                    path="/contact"
                    element={
                      <Layout>
                        <ContactPage />
                      </Layout>
                    }
                  />

                  {/* Protected Routes */}
                  <Route
                    path="/cart"
                    element={
                      <Layout>
                        <CartPage />
                      </Layout>
                    }
                  />
                  <Route
                    path="/favorites"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <FavoritesPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/checkout"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <OrdersPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/feedback"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <FeedbackPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <SettingsPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/payment/:orderId"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <PaymentPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/order-confirmation"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <OrderConfirmationPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />
                  <Route
                    path="/billing"
                    element={
                      <Layout>
                        <ProtectedRoute>
                          <BillingPage />
                        </ProtectedRoute>
                      </Layout>
                    }
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/admin"
                    element={
                      <Layout>
                        <AdminRoute>
                          <AdminDashboardPage />
                        </AdminRoute>
                      </Layout>
                    }
                  />

                  {/* 404 */}
                  <Route
                    path="*"
                    element={
                      <Layout>
                        <NotFoundPage />
                      </Layout>
                    }
                  />
                </Routes>
              </BrowserRouter>
            </ThemeProvider>
          </ToastProvider>
        </I18nextProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
