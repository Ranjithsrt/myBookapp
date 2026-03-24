import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const response = await api.forgotPassword({ email });
      setMessage(response?.message || "Reset link sent to your email.");
    } catch (err) {
      setError(err?.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-2">Forgot Password</h1>
        <p className="text-sm text-gray-500 mb-6">
          Enter your email to receive a reset link.
        </p>

        {message && (
          <p className="mb-4 text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
            {message}
          </p>
        )}
        {error && (
          <p className="mb-4 text-sm text-red-700 dark:text-red-300 font-semibold">
            {error}
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="mt-5 text-sm">
          <Link to="/login" className="text-blue-600 dark:text-blue-400">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

