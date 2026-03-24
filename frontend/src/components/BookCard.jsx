import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, ShoppingCart, Heart, Star } from "lucide-react";

export const BookCard = ({
  book,
  onAddToCart,
  onAddToFavorites,
  isFavorite = false,
  viewMode = "grid",
}) => {
  const discountPct = book.discountPrice
    ? Math.round(((book.price - book.discountPrice) / book.price) * 100)
    : 0;

  const price = book.discountPrice ?? book.price;
  const rating = Math.round(book.rating ?? 4);

  return (
    <div
      className={`group/card relative bg-gradient-to-b from-white/90 to-white/50 dark:from-zinc-900/60 dark:to-zinc-950/80 backdrop-blur-md rounded-3xl border border-white/40 dark:border-zinc-700/60 hover:-translate-y-2 hover:scale-[1.02] hover:border-gray-300 dark:hover:border-zinc-500 hover:shadow-lg hover:shadow-gray-300/40 dark:hover:shadow-zinc-900/50 transition-all duration-500 overflow-hidden flex ${viewMode === "list" ? "flex-row h-44 sm:h-52" : "flex-col h-72 sm:h-80 lg:h-96"} text-gray-900 dark:text-zinc-50 ring-1 ring-white/20 dark:ring-zinc-800/50`}
    >
      {/* Clickable Overlay to Book Details */}
      <Link to={`/book/${book._id}`} className="absolute inset-0 z-10" />

      {/* ── Cover image ──────────────────────────────── */}
      <div
        className={`relative bg-gray-50 dark:bg-zinc-900/40 flex-shrink-0 overflow-hidden ${viewMode === "list" ? "w-28 sm:w-36 h-full" : "w-full h-40 sm:h-48 lg:h-56 aspect-[3/4]"}`}
      >
        <div className="absolute inset-0 p-3">
          <div className="w-full h-full rounded-xl overflow-hidden bg-gray-100 dark:bg-zinc-800 shadow-sm">
            {book.images?.frontCover ? (
              <img
                src={book.images.frontCover}
                alt={book.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 flex flex-col items-center justify-center gap-2 px-3">
                <BookOpen
                  size={32}
                  className="text-slate-400 dark:text-zinc-600"
                />
                <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-500 text-center line-clamp-3 leading-tight">
                  {book.title}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Discount badge */}
        {discountPct > 0 && (
          <span className="absolute top-5 left-5 z-20 bg-rose-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full">
            -{discountPct}%
          </span>
        )}

        {/* Favorite button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddToFavorites?.();
          }}
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          className={`absolute z-20 top-5 right-5 w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
            isFavorite
              ? "bg-rose-500 text-white"
              : "bg-white/90 dark:bg-zinc-800/80 text-gray-400 dark:text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-zinc-700"
          }`}
        >
          <Heart size={15} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      {/* ── Info ─────────────────────────────────────── */}
      <div
        className={`flex flex-col flex-1 p-3 sm:p-4 bg-white dark:bg-transparent h-full ${viewMode === "list" ? "justify-center" : ""}`}
      >
        {/* Genre + Stars */}
        <div className="flex items-center justify-between mb-2 z-20 pointer-events-none">
          <span className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400 dark:text-zinc-300 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
            {book.genre || "Book"}
          </span>
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={10}
                className={
                  i < rating
                    ? "text-amber-400 fill-amber-400"
                    : "text-gray-200 dark:text-zinc-700"
                }
              />
            ))}
          </div>
        </div>

        {/* Title */}
        <h3
          className={`font-bold text-[13px] leading-snug text-gray-900 dark:text-zinc-50 mb-1 z-20 pointer-events-none ${viewMode === "list" ? "line-clamp-1" : "line-clamp-2"}`}
        >
          {book.title}
        </h3>

        {/* Author */}
        <p className="text-[11px] text-gray-400 dark:text-zinc-400 line-clamp-1 mb-3 z-20 pointer-events-none">
          {book.author}
        </p>

        {/* Price + Cart */}
        <div className="flex items-center justify-between mt-auto border-t border-gray-100 dark:border-zinc-800 pt-3">
          <div className="z-20 pointer-events-none">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-black text-gray-900 dark:text-white">
                ₹{price}
              </span>
              {book.discountPrice && (
                <span className="text-[11px] text-gray-400 line-through font-medium">
                  ₹{book.price}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold text-emerald-500">
              Free Delivery
            </span>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToCart?.();
            }}
            title="Add to Cart"
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-900 hover:bg-gray-700 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-xl transition-all active:scale-95 text-[11px] font-bold z-20 relative"
          >
            <ShoppingCart size={14} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
