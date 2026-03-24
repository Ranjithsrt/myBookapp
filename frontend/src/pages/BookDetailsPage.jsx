import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BookOpen,
  Star,
  ShoppingCart,
  Heart,
  Home,
} from "lucide-react";
import { api } from "../utils/api";
import { useCartStore, useFavoritesStore } from "../stores/index";
import { LoadingSpinner } from "../components/Loading";
import { useAuth } from "../hooks/useAuth";
import { toast } from "../components/Toast";

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  comment: z
    .string()
    .min(10, "Review must be at least 10 characters")
    .max(1000, "Review must be less than 1000 characters"),
});

export const BookDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [activeReviewPage, setActiveReviewPage] = useState(0);
  const [reviewsPerPage, setReviewsPerPage] = useState(1);
  const [activeImageTab, setActiveImageTab] = useState(0);
  const { isAuthenticated } = useAuth();
  const [bookError, setBookError] = useState("");
  const addToCart = useCartStore((state) => state.addItem);
  const { items: favorites, addFavorite, removeFavorite } = useFavoritesStore();
  const [cartLoading, setCartLoading] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitError, setReviewSubmitError] = useState("");
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState("");
  const [hoveredReviewRating, setHoveredReviewRating] = useState(0);
  const [reviewsReloadTick, setReviewsReloadTick] = useState(0);

  const {
    register: registerReview,
    handleSubmit: handleReviewSubmit,
    watch: watchReview,
    setValue: setReviewValue,
    formState: { errors: reviewErrors },
    reset: resetReview,
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: "",
    },
  });
  const reviewRating = watchReview("rating");

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return "";
    const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
    const longMatch = url.match(/[?&]v=([^?&]+)/);
    const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
    const videoId = shortMatch?.[1] || longMatch?.[1] || embedMatch?.[1];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : "";
  };

  const handleFavorite = async () => {
    setFavLoading(true);
    try {
      const isFav = favorites.some((f) => f._id === book._id);
      if (isFav) {
        removeFavorite(book._id);
      } else {
        addFavorite(book);
      }
    } finally {
      setFavLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!book.price && !book.discountPrice) {
      toast("Error", "Price not available for this book.", "error");
      return;
    }
    setCartLoading(true);
    try {
      const bookToAdd = {
        ...book,
        price: book.discountPrice ?? book.price,
      };
      addToCart(bookToAdd, 1);
      toast("Success", "Added to cart successfully.", "success");
    } catch (error) {
      toast(
        "Error",
        error?.message || "Failed to add to cart. Please try again.",
        "error",
      );
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        setBookError("");
        const response = await api.getBook(id);
        setBook(response.book);
      } catch (error) {
        setBookError(
          error?.message || "Unable to load this book right now. Please retry.",
        );
        toast("Error", "Unable to load book details.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  useEffect(() => {
    const updateReviewsPerPage = () => {
      setReviewsPerPage(window.innerWidth >= 1024 ? 2 : 1);
    };

    updateReviewsPerPage();
    window.addEventListener("resize", updateReviewsPerPage);
    return () => window.removeEventListener("resize", updateReviewsPerPage);
  }, []);

  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true);
      setReviewsError("");
      setActiveReviewPage(0);

      try {
        const result = await Promise.race([
          api.getBookReviews(id, { page: 1, limit: 30, sort: "newest" }),
          new Promise((_, reject) =>
            setTimeout(
              () =>
                reject(
                  new Error(
                    "Reviews are taking too long to load. Please try again.",
                  ),
                ),
              8000,
            ),
          ),
        ]);

        setReviews(result?.reviews || []);
      } catch (error) {
        const message =
          error?.message || "Unable to load reviews right now. Please refresh.";
        setReviewsError(message);
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id, reviewsReloadTick]);

  const goToPrevReview = () => {
    const totalPages = Math.max(
      Math.ceil((reviews.length > 0 ? reviews : book?.reviews || []).length / reviewsPerPage),
      1,
    );
    setActiveReviewPage((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const goToNextReview = () => {
    const totalPages = Math.max(
      Math.ceil((reviews.length > 0 ? reviews : book?.reviews || []).length / reviewsPerPage),
      1,
    );
    setActiveReviewPage((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  const submitReview = async (data) => {
    if (!isAuthenticated) {
      setReviewSubmitError("Please log in to submit your review.");
      setReviewSubmitSuccess("");
      return;
    }

    setReviewSubmitting(true);
    setReviewSubmitError("");
    setReviewSubmitSuccess("");
    try {
      const response = await api.createReview(id, data);
      const newReview = response?.review;
      if (newReview) {
        setReviews((prev) => [newReview, ...prev]);
      }
      setReviewSubmitSuccess("Thanks! Your review was submitted.");
      resetReview({ rating: 0, comment: "" });
    } catch (error) {
      setReviewSubmitError(
        error?.message || "Unable to submit review. Please try again.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const totalReviewPages = Math.max(
    Math.ceil((reviews.length > 0 ? reviews : book?.reviews || []).length / reviewsPerPage),
    1,
  );
  const displayReviews = reviews.length > 0 ? reviews : book?.reviews || [];
  const currentDisplayReviews = displayReviews.slice(
    activeReviewPage * reviewsPerPage,
    activeReviewPage * reviewsPerPage + reviewsPerPage,
  );

  useEffect(() => {
    if (activeReviewPage > totalReviewPages - 1) {
      setActiveReviewPage(0);
    }
  }, [activeReviewPage, totalReviewPages]);

  if (loading) return <LoadingSpinner />;
  if (!book)
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
          Book not found
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 mb-8">
          {bookError || "This book may have been removed or the link is incorrect."}
        </p>
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold hover:opacity-90 transition-opacity"
        >
          <Home size={18} />
          Go to Home
        </button>
      </div>
    );

  const images = [
    book.images?.frontCover,
    book.images?.insideView,
    book.images?.backCover,
  ].filter(Boolean);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* ── Main Book Card ────────────────────────────────────────── */}
      <div className="ui-panel p-6 lg:p-10 mb-8 lg:mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* LEFT: Images (Col Span 5) */}
          <div className="lg:col-span-5 h-max">
            {/* Main Top Full Image */}
            <div className="w-full bg-gray-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl h-[320px] sm:h-[420px] lg:h-[520px] flex items-center justify-center p-5 overflow-hidden relative group">
              {images[activeImageTab] ? (
                <img
                  src={images[activeImageTab]}
                  alt="Book"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500 rounded-xl"
                />
              ) : (
                <BookOpen
                  size={48}
                  className="text-gray-300 dark:text-zinc-700"
                />
              )}
            </div>

            {/* Bottom 3-image Row */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {images.slice(0, 3).map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageTab(idx)}
                    className={`aspect-[4/3] rounded-xl border-2 overflow-hidden transition-all ${
                      activeImageTab === idx
                        ? "border-blue-500 shadow-sm ring-2 ring-blue-500/20"
                        : "border-gray-200 dark:border-zinc-800 opacity-75 hover:opacity-100 hover:border-blue-300"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Preview ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Content (Col Span 7) */}
          <div className="lg:col-span-7 flex flex-col">
            {/* SECTION 1: TITLE & RATING */}
            <div className="pb-6 border-b border-gray-100 dark:border-zinc-800">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="ui-chip-rose uppercase tracking-widest">
                  {book.genre || "Book"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight mb-2">
                {book.title}
              </h1>

              <p className="text-lg text-slate-600 dark:text-zinc-400 mb-4">
                by{" "}
                <span className="font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer">
                  {book.author}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  <Star size={18} className="fill-current" />
                  <span className="font-bold ml-1">
                    {Math.round(book.rating ?? 4)}
                  </span>
                </div>
                <span className="text-gray-300 dark:text-zinc-700 mx-2">|</span>
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                  {book.totalReviews ?? 0} ratings
                </span>
              </div>
            </div>

            {/* SECTION 2: MONEY & ACTIONS */}
            <div className="py-6 border-b border-gray-100 dark:border-zinc-800">
              <div className="bg-gray-50/50 dark:bg-zinc-900/50 rounded-2xl p-6 border border-gray-100 dark:border-zinc-800">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-black text-rose-600 dark:text-rose-500">
                        ₹{book.discountPrice ?? book.price}
                      </span>
                      {book.discountPrice && (
                        <span className="text-lg line-through text-gray-400 font-medium tracking-tight">
                          ₹{book.price}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                      Inclusive of all taxes
                    </p>
                  </div>
                </div>

                {book.stock > 0 ? (
                  <div className="mb-6 flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      In Stock ({book.stock} available)
                    </span>
                  </div>
                ) : (
                  <div className="mb-6 flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-500">
                      Out of Stock
                    </span>
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={handleAddToCart}
                    disabled={book.stock === 0 || cartLoading}
                    className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 rounded-xl font-bold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 flex items-center justify-center gap-2"
                  >
                    {cartLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={20} /> Add to Cart
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleFavorite}
                    disabled={favLoading}
                    className="w-14 h-14 flex-shrink-0 flex items-center justify-center border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-400 dark:text-zinc-400 rounded-xl hover:border-rose-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all duration-300 shadow-sm disabled:opacity-50"
                  >
                    {favorites.some((f) => f._id === book?._id) ? (
                      <Heart
                        size={22}
                        fill="currentColor"
                        className="text-rose-500"
                      />
                    ) : (
                      <Heart size={22} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 3: DESCRIPTION */}
            <div className="py-6 border-b border-gray-100 dark:border-zinc-800">
              <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-lg">
                About this item
              </h3>
              <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {book.description}
              </p>
            </div>

            {/* SECTION 4: PRODUCT DETAILS/PUBLISHER */}
            <div className="pt-6">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-lg">
                Product Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                <div className="flex items-start gap-4 pb-2">
                  <span className="w-24 flex-shrink-0 text-gray-500 dark:text-zinc-400 font-medium">
                    Publisher
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {book.publisher || "Independently published"}
                  </span>
                </div>
                <div className="flex items-start gap-4 pb-2">
                  <span className="w-24 flex-shrink-0 text-gray-500 dark:text-zinc-400 font-medium">
                    Language
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {book.language}
                  </span>
                </div>
                <div className="flex items-start gap-4 pb-2">
                  <span className="w-24 flex-shrink-0 text-gray-500 dark:text-zinc-400 font-medium">
                    Pages
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {book.pages}
                  </span>
                </div>
                <div className="flex items-start gap-4 pb-2">
                  <span className="w-24 flex-shrink-0 text-gray-500 dark:text-zinc-400 font-medium">
                    Format
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {book.variant}
                  </span>
                </div>
                {book.isbn && (
                  <div className="flex items-start gap-4 pb-2">
                    <span className="w-24 flex-shrink-0 text-gray-500 dark:text-zinc-400 font-medium">
                      ISBN
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {book.isbn}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Trailer ──────────────────────────────────────────────── */}
      {book.youtubeTrailer && getYoutubeEmbedUrl(book.youtubeTrailer) && (
        <div className="bg-white dark:bg-zinc-950/80 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 lg:p-10 shadow-sm mb-8">
          <h2 className="section-title mb-5">
            Book Trailer
          </h2>
          <div className="relative w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-zinc-700">
            <iframe
              src={getYoutubeEmbedUrl(book.youtubeTrailer)}
              title={`Trailer for ${book.title}`}
              className="w-full aspect-video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* ── Related Books ─────────────────────────────────────────── */}
      {book.relatedBooks && book.relatedBooks.length > 0 && (
        <div className="bg-white dark:bg-zinc-950/80 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 lg:p-10 shadow-sm mb-8">
          <h2 className="section-title mb-6">
            Related Books
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {book.relatedBooks.map((related) => (
              <Link
                key={related._id}
                to={`/book/${related._id}`}
                className="group rounded-2xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900/60 p-4 hover:border-rose-400 transition-colors"
              >
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white dark:bg-zinc-800 mb-3">
                  {related.images?.frontCover ? (
                    <img
                      src={related.images.frontCover}
                      alt={related.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <BookOpen size={28} />
                    </div>
                  )}
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 line-clamp-2">
                  {related.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                  {related.author}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                    ₹{related.price}
                  </p>
                  <p className="text-xs text-amber-500 font-semibold">
                    ★ {related.rating ?? 0}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── Customer Reviews Carousel ─────────────────────────────── */}
      <div className="bg-white dark:bg-zinc-950/80 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 lg:p-10 shadow-sm">
        <div className="mb-8 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/60 p-5">
          <h3 className="section-title text-lg mb-3">
            Write a Review
          </h3>
          {reviewSubmitSuccess && (
            <p className="mb-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {reviewSubmitSuccess}
            </p>
          )}
          {reviewSubmitError && (
            <p className="mb-3 text-sm font-semibold text-red-700 dark:text-red-300">
              {reviewSubmitError}
            </p>
          )}
          <form onSubmit={handleReviewSubmit(submitReview)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Rating
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setReviewValue("rating", starValue)}
                    onMouseEnter={() => setHoveredReviewRating(starValue)}
                    onMouseLeave={() => setHoveredReviewRating(0)}
                    className="p-1"
                    aria-label={`Rate ${starValue} star`}
                  >
                    <Star
                      size={20}
                      className={
                        (hoveredReviewRating || reviewRating) >= starValue
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-300 dark:text-zinc-600"
                      }
                    />
                  </button>
                ))}
              </div>
              {reviewErrors.rating && (
                <p className="text-xs text-red-600 mt-1">
                  {reviewErrors.rating.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Comment
              </label>
              <textarea
                {...registerReview("comment")}
                rows={4}
                placeholder="Share your thoughts about this book..."
                className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
              />
              <div className="flex items-center justify-between mt-1">
                {reviewErrors.comment ? (
                  <p className="text-xs text-red-600">{reviewErrors.comment.message}</p>
                ) : (
                  <span className="text-xs text-gray-400">
                    {watchReview("comment")?.length || 0}/1000
                  </span>
                )}
                {!isAuthenticated && (
                  <span className="text-xs text-amber-600 dark:text-amber-400">
                    Please login to submit.
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold disabled:opacity-60"
            >
              {reviewSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title flex items-center gap-2">
            Customer Reviews
            <span className="ui-chip-amber">
              {displayReviews.length}
            </span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToPrevReview}
              disabled={displayReviews.length <= 1}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={goToNextReview}
              disabled={displayReviews.length <= 1}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>

        {reviewsLoading && displayReviews.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 p-6 text-sm text-gray-500 dark:text-zinc-400">
            Loading reviews...
          </div>
        ) : reviewsError && displayReviews.length === 0 ? (
          <div className="rounded-2xl border border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-900/20 p-6">
            <p className="text-sm font-semibold text-red-700 dark:text-red-300 mb-3">
              {reviewsError}
            </p>
            <button
              type="button"
              onClick={() => setReviewsReloadTick((prev) => prev + 1)}
              className="text-sm font-semibold text-red-700 dark:text-red-300 underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : displayReviews.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 p-6 text-sm text-gray-500 dark:text-zinc-400">
            No reviews yet for this book.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {currentDisplayReviews.map((review) => (
                <div
                  key={review?._id}
                  className="bg-gray-50 dark:bg-zinc-900/50 border border-gray-100 dark:border-zinc-800 p-5 rounded-2xl"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {review?.user?.firstName || "Anonymous"}{" "}
                        {review?.user?.lastName || ""}
                      </p>
                      <div className="flex gap-0.5 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={
                              i < (review?.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300 dark:text-zinc-700"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-gray-400">
                      {new Date(review?.createdAt).toLocaleDateString(
                        undefined,
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed italic">
                    "{review?.comment}"
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-4">
              Page {activeReviewPage + 1} of {totalReviewPages}
            </p>
          </>
        )}
      </div>

      <div className="mt-6 flex justify-start">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold hover:opacity-90 transition-opacity"
        >
          <Home size={16} />
          Home
        </button>
      </div>
    </div>
  );
};
