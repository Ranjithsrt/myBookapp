import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/index";
import { api } from "../utils/api";
import { toast } from "../components/Toast";

const registerSchema = z
  .object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    email: z.string().email("Invalid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const RegisterPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    isSubmitting,
  } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [error, setError] = React.useState("");
  const [socialLoading, setSocialLoading] = React.useState("");

  const handleSocialRegister = async (provider) => {
    setSocialLoading(provider);
    setError("");
    setTimeout(() => {
      setError(`${provider} signup is not yet configured on backend. Use email register for now.`);
      setSocialLoading("");
    }, 500);
  };

  const onSubmit = async (data) => {
    try {
      setError("");
      const response = await api.register(data);
      setUser(response.user);
      toast("Success", "Account created successfully.", "success");
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left - Brand */}
      <div className="hidden lg:flex w-1/2 bg-dark-bg text-light-bg flex-col items-center justify-center p-12">
        <div className="text-center">
          <div className="text-6xl mb-4">📚</div>
          <h1 className="text-4xl font-bold mb-4">MyBook Store</h1>
          <p className="text-gray-400">Join our community of book lovers</p>
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold mb-6">Create Account</h2>

          {error && (
            <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  {...register("firstName")}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-dark-bg dark:focus:ring-light-bg"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-sm">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  {...register("lastName")}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-dark-bg dark:focus:ring-light-bg"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-sm">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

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

            <div>
              <label className="block text-sm font-medium mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                {...register("confirmPassword")}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-dark-bg dark:focus:ring-light-bg"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg py-2 rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? "Creating account..." : "Register"}
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleSocialRegister("Google")}
                disabled={!!socialLoading}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-60"
              >
                {socialLoading === "Google" ? "..." : "Google"}
              </button>
              <button
                type="button"
                onClick={() => handleSocialRegister("Facebook")}
                disabled={!!socialLoading}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-60"
              >
                {socialLoading === "Facebook" ? "..." : "Facebook"}
              </button>
              <button
                type="button"
                onClick={() => handleSocialRegister("Instagram")}
                disabled={!!socialLoading}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-60"
              >
                {socialLoading === "Instagram" ? "..." : "Instagram"}
              </button>
            </div>
          </form>

          <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-dark-bg dark:text-light-bg hover:underline font-medium"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
