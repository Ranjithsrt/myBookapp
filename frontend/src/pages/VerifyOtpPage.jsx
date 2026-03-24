import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../utils/api";

export const VerifyOtpPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const sendOtp = async () => {
    if (!email) return;
    setSending(true);
    setError("");
    setInfo("");
    try {
      const response = await api.sendOTP({ email });
      setInfo(response?.message || "OTP sent.");
    } catch (err) {
      setError(err?.message || "Failed to send OTP.");
    } finally {
      setSending(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      await api.verifyOTP({ email, otp });
      setInfo("Email verified successfully. You can now login.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err?.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-2">Verify OTP</h1>
        <p className="text-sm text-gray-500 mb-6">
          Verify your email using the one-time password.
        </p>

        {info && (
          <p className="mb-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            {info}
          </p>
        )}
        {error && (
          <p className="mb-3 text-sm font-semibold text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <form onSubmit={verifyOtp} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
          />
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
            />
            <button
              type="button"
              onClick={sendOtp}
              disabled={sending || !email}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 font-semibold disabled:opacity-60"
            >
              {sending ? "..." : "Send"}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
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

