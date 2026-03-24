import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { api } from "../utils/api";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\d{10}$/, "Phone must be 10 digits"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export function ContactPage() {
  const { t } = useTranslation();
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      await api.sendContactMessage(data);
      setSubmitSuccess(true);
      reset();
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (error) {
      setSubmitError(
        error.message || "Failed to send message. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-dark-bg dark:text-light-bg mb-2">
            {t("common.contact")}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            We'd love to hear from you. Send us a message and we'll get back to
            you as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-dark-bg dark:bg-light-bg p-6 rounded-lg">
            <h3 className="text-light-bg dark:text-dark-bg font-semibold mb-2">
              Email
            </h3>
            <p className="text-gray-300 dark:text-gray-600">
              support@mybook.com
            </p>
          </div>
          <div className="bg-dark-bg dark:bg-light-bg p-6 rounded-lg">
            <h3 className="text-light-bg dark:text-dark-bg font-semibold mb-2">
              Phone
            </h3>
            <p className="text-gray-300 dark:text-gray-600">
              +91 (555) 123-4567
            </p>
          </div>
          <div className="bg-dark-bg dark:bg-light-bg p-6 rounded-lg">
            <h3 className="text-light-bg dark:text-dark-bg font-semibold mb-2">
              Address
            </h3>
            <p className="text-gray-300 dark:text-gray-600">Chennai, India</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
          {submitSuccess && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg">
              Thank you for your message! We'll get back to you soon.
            </div>
          )}

          {submitError && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                  Name
                </label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="Your name"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                  Email
                </label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                Phone
              </label>
              <input
                {...register("phone")}
                type="tel"
                placeholder="1234567890"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                Subject
              </label>
              <input
                {...register("subject")}
                type="text"
                placeholder="How can we help?"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg"
              />
              {errors.subject && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.subject.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                Message
              </label>
              <textarea
                {...register("message")}
                placeholder="Your message..."
                rows="6"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg resize-none"
              />
              {errors.message && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg font-semibold py-3 rounded-lg hover:bg-opacity-90 dark:hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
