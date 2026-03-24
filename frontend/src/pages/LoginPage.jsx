import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Moon, Sun, UserCircle2, Facebook, Instagram, Linkedin } from "lucide-react";
import { useAuthStore } from "../stores/index";
import { api } from "../utils/api";
import { toast } from "../components/Toast";
import { useTheme } from "../contexts/ThemeContext";

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const LoginPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    isSubmitting,
  } = useForm({
    resolver: zodResolver(loginSchema),
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const setUser = useAuthStore((state) => state.setUser);
  const [error, setError] = React.useState("");

  const SOCIAL_AUTH_URLS = {
    Google: import.meta.env.VITE_GOOGLE_AUTH_URL || "/api/auth/google",
    Facebook: import.meta.env.VITE_FACEBOOK_AUTH_URL || "/api/auth/facebook",
    Instagram: import.meta.env.VITE_INSTAGRAM_AUTH_URL || "/api/auth/instagram",
  };

  const handleSocialLogin = (provider) => {
    const authUrl = SOCIAL_AUTH_URLS[provider];
    window.location.href = authUrl;
  };

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const socialStatus = params.get("social");
    const provider = params.get("provider");
    const message = params.get("message");

    if (!socialStatus) return;

    if (socialStatus === "error") {
      setError(message || `${provider || "Social"} login failed.`);
      return;
    }

    if (socialStatus === "success") {
      (async () => {
        try {
          const response = await api.getCurrentUser();
          setUser(response.user);
          toast("Success", `${provider || "Social"} login successful.`, "success");
          navigate(response?.user?.role === "admin" ? "/admin" : "/");
        } catch (err) {
          setError("Social login completed but session could not be loaded.");
        }
      })();
    }
  }, [location.search, navigate, setUser]);

  const onSubmit = async (data) => {
    try {
      setError("");
      const response = await api.login(data);
      setUser(response.user);
      toast("Success", "Logged in successfully.", "success");
      navigate(response?.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/70"
          >
            <BookOpen size={18} />
            <span className="font-black tracking-tight">MyBook</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => navigate("/login")}
              className="p-2 rounded-xl border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800"
              title="Go to login"
            >
              <UserCircle2 size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-[calc(100vh-84px)] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-7 shadow-sm">
            <h2 className="text-3xl font-bold mb-1">Login</h2>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6">Welcome back to MyBook Store</p>

            {error && (
              <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  {...register("email")}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-dark-bg dark:focus:ring-light-bg"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  {...register("password")}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-dark-bg dark:focus:ring-light-bg"
                  placeholder="••••••••"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg py-2 rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleSocialLogin("Google")}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin("Facebook")}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Facebook
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin("Instagram")}
                  className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Instagram
                </button>
              </div>
              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2">
                Social login uses backend OAuth routes. You can override with `.env` (`VITE_GOOGLE_AUTH_URL`, `VITE_FACEBOOK_AUTH_URL`, `VITE_INSTAGRAM_AUTH_URL`).
              </p>
            </form>

            <div className="mt-3 flex items-center justify-between text-sm">
              <button
                onClick={() => navigate("/forgot-password")}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Forgot Password?
              </button>
              <button
                onClick={() => navigate("/verify-otp")}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Verify OTP
              </button>
            </div>

            <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/register")}
                className="text-dark-bg dark:text-light-bg hover:underline font-medium"
              >
                Register
              </button>
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 right-4 flex items-center gap-2 z-30">
        <a href="https://www.facebook.com" target="_blank" rel="noreferrer" className="p-2 rounded-full border border-gray-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 hover:text-blue-600">
          <Facebook size={16} />
        </a>
        <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="p-2 rounded-full border border-gray-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 hover:text-pink-600">
          <Instagram size={16} />
        </a>
        <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="p-2 rounded-full border border-gray-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 hover:text-sky-600">
          <Linkedin size={16} />
        </a>
      </div>
    </div>
  );
};
