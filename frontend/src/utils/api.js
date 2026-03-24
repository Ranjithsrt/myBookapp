import axios from "axios";
import { useAuthStore, useCartStore, useFavoritesStore } from "../stores/index.js";

const API_BASE = "/api";

const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

export const api = {
  // Auth endpoints
  register: (data) => axiosInstance.post("/auth/register", data),
  login: (data) => axiosInstance.post("/auth/login", data),
  logout: () => axiosInstance.post("/auth/logout"),
  sendOTP: (data) => axiosInstance.post("/auth/send-otp", data),
  verifyOTP: (data) => axiosInstance.post("/auth/verify-otp", data),
  forgotPassword: (data) => axiosInstance.post("/auth/forgot-password", data),
  resetPassword: (data) => axiosInstance.post("/auth/reset-password", data),
  getCurrentUser: () =>
    axiosInstance.get("/auth/me", { suppressErrorToast: true }),
  updateProfile: (data) => axiosInstance.put("/auth/profile", data),
  updateProfileImage: (formData) =>
    axiosInstance.post("/auth/profile-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // Book endpoints
  getBooks: (params) => axiosInstance.get("/books", { params }),
  getBook: (id) => axiosInstance.get(`/books/${id}`),
  getFeaturedBooks: () => axiosInstance.get("/books/featured"),
  getBestSellers: () => axiosInstance.get("/books/best-sellers"),
  getGenres: () => axiosInstance.get("/books/genres"),
  getVariants: () => axiosInstance.get("/books/variants"),
  getPriceRange: () => axiosInstance.get("/books/price-range"),

  // Order endpoints
  createOrder: (data) => axiosInstance.post("/orders", data),
  getMyOrders: (params) => axiosInstance.get("/orders/my", { params }),
  getOrder: (id) => axiosInstance.get(`/orders/${id}`),
  cancelOrder: (id) => axiosInstance.post(`/orders/${id}/cancel`),

  // Review endpoints
  createReview: (bookId, data) =>
    axiosInstance.post(`/reviews/${bookId}`, data),
  getBookReviews: (bookId, params) =>
    axiosInstance.get(`/reviews/${bookId}`, { params }),
  updateReview: (id, data) => axiosInstance.put(`/reviews/${id}`, data),
  deleteReview: (id) => axiosInstance.delete(`/reviews/${id}`),
  markHelpful: (id) => axiosInstance.post(`/reviews/${id}/helpful`),
  getPendingReviews: (params) => axiosInstance.get("/reviews/admin/pending", { params }),
  approveReview: (id, data) => axiosInstance.post(`/reviews/${id}/approve`, data),
  rejectReview: (id, data) => axiosInstance.post(`/reviews/${id}/reject`, data),

  // Payment endpoints
  createPayment: (data) => axiosInstance.post("/payment/create", data),
  verifyPayment: (data) => axiosInstance.post("/payment/verify", data),
  generateUPIQR: (data) => axiosInstance.post("/payment/upi-qr", data),
  getPaymentStatus: (transactionId) => axiosInstance.get(`/payment/${transactionId}`),

  // Admin endpoints
  getDashboardStats: () => axiosInstance.get("/admin/stats"),
  getSalesAnalytics: (params) =>
    axiosInstance.get("/admin/sales-analytics", { params }),
  getTopBooks: (params) => axiosInstance.get("/admin/top-books", { params }),
  getMonthlySalesReport: () => axiosInstance.get("/admin/monthly-report"),
  getOrderTracking: (params) =>
    axiosInstance.get("/admin/order-tracking", { params }),
  updateOrderStatusAdmin: (id, data) => axiosInstance.put(`/orders/${id}/status`, data),

  // Book admin operations
  createBook: (data) => axiosInstance.post("/books", data),
  updateBook: (id, data) => axiosInstance.put(`/books/${id}`, data),
  deleteBook: (id) => axiosInstance.delete(`/books/${id}`),

  // Coupon endpoints
  createCoupon: (data) => axiosInstance.post("/admin/coupons", data),
  getCoupons: (params) => axiosInstance.get("/admin/coupons", { params }),
  updateCoupon: (id, data) => axiosInstance.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id) => axiosInstance.delete(`/admin/coupons/${id}`),

  // Contact & Feedback endpoints
  sendContactMessage: (data) => axiosInstance.post("/contact", data),
  submitFeedback: (data) => axiosInstance.post("/feedback", data),

  // Chatbot endpoints (Free AI - Groq, Google, Ollama)
  chatWithBot: (data) => axiosInstance.post("/chat/chat", data),
  getAIRecommendations: (data) =>
    axiosInstance.post("/chat/recommendations", data),
  generateBookSummary: (data) => axiosInstance.post("/chat/summary", data),
  askQuestion: (data) => axiosInstance.post("/chat/question", data),
};

import { toast } from "../components/Toast.jsx";

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      useCartStore.getState().setActiveUser(null);
      useFavoritesStore.getState().setActiveUser(null);
    }
    if (error.config?.suppressErrorToast) {
      return Promise.reject(error.response?.data || error);
    }
    const status = error.response?.status;
    const rawMessage =
      error.response?.data?.message || error.message || "An unexpected error occurred";
    const message =
      !error.response
        ? "Unable to reach server. Please check your internet connection."
        : status === 500
          ? "Server is busy right now. Please try again in a moment."
          : rawMessage;
    toast("Error", message, "error");
    return Promise.reject(error.response?.data || error);
  },
);

export default axiosInstance;
