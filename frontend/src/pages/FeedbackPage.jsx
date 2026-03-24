import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { useAuth } from "../hooks/useAuth";
import { api } from "../utils/api";
import { Star } from "lucide-react";

const feedbackSchema = z.object({
  category: z.enum([
    "Product Quality",
    "Delivery Service",
    "Customer Service",
    "Website Experience",
    "Other",
  ]),
  rating: z.number().min(1, "Please select a rating").max(5),
  comment: z
    .string()
    .min(10, "Feedback must be at least 10 characters")
    .max(1000, "Feedback must be less than 1000 characters"),
});

export function FeedbackPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      rating: 0,
    },
  });

  const rating = watch("rating");

  const onSubmit = async (data) => {
    if (!isAuthenticated) {
      setSubmitError("Please log in to submit feedback.");
      return;
    }

    setIsLoading(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      await api.submitFeedback(data);
      setSubmitSuccess(true);
      reset();
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (error) {
      const rawMessage = error?.message || "";
      const normalizedMessage = rawMessage.toLowerCase();

      if (
        normalizedMessage.includes("path `userid` is required") ||
        normalizedMessage.includes("path 'userid' is required") ||
        normalizedMessage.includes("no token provided") ||
        normalizedMessage.includes("invalid token") ||
        normalizedMessage.includes("token expired") ||
        normalizedMessage.includes("unauthorized")
      ) {
        setSubmitError("Your session expired. Please log in and try again.");
      } else {
        setSubmitError(
          rawMessage || "Failed to submit feedback. Please try again.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-light-bg dark:bg-dark-bg py-12 px-4 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-dark-bg dark:text-light-bg mb-4">
            Login Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please log in to submit your feedback.
          </p>
          <a
            href="/login"
            className="inline-block bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg font-semibold py-2 px-6 rounded-lg hover:bg-opacity-90"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-dark-bg dark:text-light-bg mb-2">
            Share Your Feedback
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Your feedback helps us improve our services. We appreciate your
            thoughts!
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
          {submitSuccess && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg">
              Thank you for your feedback! We appreciate your input.
            </div>
          )}

          {submitError && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                Category
              </label>
              <select
                {...register("category")}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg"
              >
                <option value="">Select a category</option>
                <option value="Product Quality">Product Quality</option>
                <option value="Delivery Service">Delivery Service</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Website Experience">Website Experience</option>
                <option value="Other">Other</option>
              </select>
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-3">
                How would you rate your experience?
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue("rating", star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={`${
                        (hoveredRating || rating) >= star
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300 dark:text-gray-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {errors.rating && (
                <p className="text-red-500 text-sm mt-2">
                  {errors.rating.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-bg dark:text-light-bg mb-2">
                Your Feedback
              </label>
              <textarea
                {...register("comment")}
                placeholder="Tell us what you think..."
                rows="6"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-dark-bg dark:text-light-bg focus:outline-none focus:border-dark-bg dark:focus:border-light-bg resize-none"
              />
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                {watch("comment")?.length || 0}/1000 characters
              </p>
              {errors.comment && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.comment.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg font-semibold py-3 rounded-lg hover:bg-opacity-90 dark:hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
