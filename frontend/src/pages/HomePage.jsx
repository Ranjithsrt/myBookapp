import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BookCard } from "../components/BookCard";
import { EmptyState, BookCardSkeleton } from "../components/Loading";
import { useCartStore, useFavoritesStore } from "../stores/index";
import { api } from "../utils/api";
import { toast } from "../components/Toast";
import {
  Search,
  ChevronRight,
  ChevronDown,
  Grid,
  List,
  SlidersHorizontal,
  RotateCcw,
  BookOpen,
  IndianRupee,
  ArrowUpDown,
} from "lucide-react";

export const HomePage = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addItem);
  const { items: favorites, addFavorite, removeFavorite } = useFavoritesStore();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [genres, setGenres] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 5000 });
  const [showSidebar, setShowSidebar] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [openSections, setOpenSections] = useState({
    search: true,
    genre: true,
    price: true,
    sort: true,
  });

  const defaultFilterState = useCallback(
    (maxPrice = 5000, search = "") => ({
      search,
      genre: "All",
      maxPrice,
      sort: "newest",
      page: 1,
    }),
    [],
  );

  const initialSearch = new URLSearchParams(location.search).get("search") || "";

  const [filters, setFilters] = useState(defaultFilterState(5000, initialSearch));

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const isForcedHome = params.get("home") === "1";
    const querySearch = params.get("search") || "";
    const queryPage = Number.parseInt(params.get("page") || "1", 10);
    const safePage = Number.isFinite(queryPage) && queryPage > 0 ? queryPage : 1;

    if (isForcedHome) {
      setFilters(defaultFilterState(priceRange.max || 5000, ""));
      navigate("/", { replace: true });
      return;
    }

    setFilters((prev) => ({
      ...prev,
      search: querySearch,
      page: safePage,
    }));
  }, [location.search, navigate, priceRange.max, defaultFilterState]);

  // ── Init: genres + price range (runs ONCE) ──────────────────────
  useEffect(() => {
    (async () => {
      try {
        const [g, p] = await Promise.all([
          api.getGenres(),
          api.getPriceRange(),
        ]);
        setGenres(g.genres || []);
        const maxP = p.maxPrice || 5000;
        setPriceRange({ min: p.minPrice || 0, max: maxP });
        setFilters((prev) => ({ ...prev, maxPrice: maxP }));
      } catch (e) {
        toast("Error", "Failed to load filters. Please refresh.", "error");
      }
    })();
  }, []);

  // ── Books: re-fetch whenever filters change ─────────────────────
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getBooks({
        ...filters,
        genre: filters.genre === "All" ? undefined : filters.genre,
      });
      const nextBooks = Array.isArray(res?.books)
        ? res.books
        : Array.isArray(res?.data)
          ? res.data
          : [];
      setBooks(nextBooks);
    } catch (err) {
      const apiMessage =
        err?.message ||
        err?.errors?.[0] ||
        "Couldn't load books. Please refresh and try again.";
      const isRateLimit =
        apiMessage.toLowerCase().includes("too many") ||
        (typeof err === "string" && err.toLowerCase().includes("too many"));
      setError(
        isRateLimit
          ? "You're browsing too fast — please wait a moment and try again. 🕐"
          : !navigator.onLine
            ? "No internet connection. Please check your network. 📡"
            : apiMessage,
      );
      toast(
        "Error",
        isRateLimit
          ? "Too many requests. Please wait a moment."
          : apiMessage,
        "error",
      );
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks();
    }, 400); // Debounce by 400ms to avoid slamming API on keystrokes/sliders
    return () => clearTimeout(timer);
  }, [fetchBooks]);

  const resetFilters = () => setFilters(defaultFilterState(priceRange.max, ""));

  const handleFavorite = (book) => {
    const isFav = favorites.some((f) => f._id === book._id);
    isFav ? removeFavorite(book._id) : addFavorite(book);
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen">
      {/* ── Breadcrumb bar ─────────────────────────────────────── */}
      <div className="ui-panel-soft mt-2 lg:mt-3 sticky top-[var(--header-height,80px)] z-30 backdrop-blur-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 sm:py-4 lg:py-5 flex flex-col xl:flex-row xl:items-center gap-3 xl:gap-5">
          <nav className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-[15px] font-semibold text-gray-500 flex-shrink-0">
            <Link
              to="/?home=1"
              className="inline-flex items-center ps-8 py-1.5 rounded-lg bg-gray-100/70 dark:bg-zinc-800/70 hover:text-rose-500 hover:-translate-y-0.5 transition-all duration-200 uppercase tracking-[0.08em] text-[13px] "
            >
              {t("common.home")}
            </Link>
            <ChevronRight
              size={13}
              className="mx-0.3 sm:mx-1 flex-shrink-0 text-gray-400/90"
            />
            <span className="inline-flex items-center px-1 py-1.5 rounded-lg bg-gray-100/80 dark:bg-zinc-800/80 text-[13px] font-semibold text-gray-700 dark:text-gray-200 max-w-[260px] truncate uppercase tracking-[0.08em]">
              {filters.genre === "All" ? t("homePage.allBooks") : filters.genre}
            </span>
          </nav>

          {/* Breadcrumb Search */}
          <div className="flex-1 flex justify-center">
            <div className="relative w-full max-w-2xl">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    search: e.target.value,
                    page: 1,
                  })
                }
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:border-gray-200 dark:hover:border-zinc-800 focus:border-gray-200 dark:focus:border-zinc-800 rounded-[3px] text-sm outline-none focus:outline-none focus:ring-0 shadow-sm shadow-gray-200/80 dark:shadow-none transition-all"
                placeholder={t("homePage.searchBooksAuthors")}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="ui-chip-blue hidden sm:inline-flex mr-1 uppercase tracking-[0.06em] text-xs sm:text-sm">
              {t("homePage.booksCount", { count: books.length })}
            </span>
            <button
              onClick={() => setViewMode("grid")}
              className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors ${viewMode === "grid" ? "bg-slate-900 text-white dark:bg-zinc-800 dark:text-zinc-100" : "text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50"}`}
              title={t("homePage.gridView")}
            >
              <Grid size={15} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors ${viewMode === "list" ? "bg-slate-900 text-white dark:bg-zinc-800 dark:text-zinc-100" : "text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50"}`}
              title={t("homePage.listView")}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>
      {/* ── Layout ─────────────────────────────────────────────── */}
      <div className="max-w-[1600px] mx-auto flex lg:px-6 lg:py-8 lg:gap-8">
        {/* ── Sidebar ───────────────────────────────────────────── */}
        <aside
          className={`
          ${showSidebar ? "fixed inset-0 z-50 overflow-y-auto" : "hidden"}
          lg:block lg:relative lg:inset-auto lg:z-auto lg:overflow-visible
          w-72 flex-shrink-0 bg-gradient-to-b from-white to-gray-50 dark:from-zinc-950 dark:to-zinc-900/80
          border-r lg:border border-gray-200 dark:border-zinc-700
          lg:rounded-2xl lg:h-max lg:mb-12
        `}
        >
          <div className="p-6 sticky top-8">
            {/* Close button for mobile */}
            {showSidebar && (
              <button
                onClick={() => setShowSidebar(false)}
                className="mb-6 lg:hidden text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-rose-500"
              >
                ← Close Filters
              </button>
            )}

            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-sm uppercase tracking-[0.18em] text-gray-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-gray-400" />{" "}
                {t("homePage.filters")}
              </h2>
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-[10px] font-bold text-gray-400 hover:text-rose-500 transition-colors uppercase tracking-wider"
              >
                <RotateCcw size={11} /> {t("homePage.reset")}
              </button>
            </div>

            <div className="space-y-6">
              {/* Search */}
              <FilterSection
                title={t("homePage.search")}
                icon={<Search size={13} />}
                open={openSections.search}
                onToggle={() => toggleSection("search")}
              >
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        search: e.target.value,
                        page: 1,
                      })
                    }
                    className="w-full pl-9 pr-3 py-2.5 bg-white/80 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 focus:border-gray-400 dark:focus:border-zinc-600 rounded-xl text-sm outline-none transition-all"
                    placeholder={t("homePage.titleAuthor")}
                  />
                </div>
              </FilterSection>

              {/* Genre */}
              <FilterSection
                title={t("common.genre")}
                icon={<BookOpen size={13} />}
                open={openSections.genre}
                onToggle={() => toggleSection("genre")}
              >
                <div className="flex flex-wrap gap-2">
                  {["All", ...genres.slice(0, 8)].map((g) => (
                    <button
                      key={g}
                      onClick={() =>
                        setFilters({ ...filters, genre: g, page: 1 })
                      }
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                        filters.genre === g
                          ? "bg-black text-white border-black dark:bg-white dark:text-zinc-950 dark:border-white"
                          : "border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-300 hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-zinc-950 dark:hover:border-white"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </FilterSection>

              {/* Price */}
              <FilterSection
                title={t("homePage.maxPrice")}
                icon={<IndianRupee size={13} />}
                open={openSections.price}
                onToggle={() => toggleSection("price")}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    ₹{filters.maxPrice}
                  </span>
                </div>
                <input
                  type="range"
                  min={priceRange.min}
                  max={priceRange.max || 5000}
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      maxPrice: +e.target.value,
                      page: 1,
                    })
                  }
                  className="w-full cursor-pointer range-slider-custom"
                  style={{
                    "--range-progress": `${((filters.maxPrice - priceRange.min) / Math.max(1, (priceRange.max || 5000) - priceRange.min)) * 100}%`,
                  }}
                />
                <div className="flex justify-between mt-1 text-[10px] font-medium text-gray-400">
                  <span>₹{priceRange.min}</span>
                  <span>₹{priceRange.max}</span>
                </div>
              </FilterSection>

              {/* Sort */}
              <FilterSection
                title={t("homePage.sortBy")}
                icon={<ArrowUpDown size={13} />}
                open={openSections.sort}
                onToggle={() => toggleSection("sort")}
              >
                <select
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters({ ...filters, sort: e.target.value, page: 1 })
                  }
                  className="w-full px-3 py-2.5 bg-white/80 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 focus:border-gray-400 dark:focus:border-zinc-600 rounded-xl text-sm outline-none transition-all font-medium cursor-pointer"
                >
                  <option value="newest">{t("homePage.newestFirst")}</option>
                  <option value="priceLow">
                    {t("homePage.priceLowToHigh")}
                  </option>
                  <option value="priceHigh">
                    {t("homePage.priceHighToLow")}
                  </option>
                  <option value="rating">{t("homePage.topRated")}</option>
                </select>
              </FilterSection>
            </div>
          </div>
        </aside>

        {/* ── Main Content ───────────────────────────────────────── */}
        <main className="flex-1 bg-transparent min-h-[calc(100vh-8rem)]">
          <div className="p-4 sm:p-6 lg:p-0 lg:pb-16">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200 dark:border-zinc-800">
              <div>
                <h1 className="section-title bg-gradient-to-r from-gray-900/20 via-rose-500/20 to-transparent -webkit-background-clip-text bg-clip-text pb-4 mb-4 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-24 after:h-[3px] after:bg-gradient-to-r after:from-rose-500 after:to-pink-500 after:rounded-full">
                  {filters.genre === "All"
                    ? t("homePage.featuredBooks")
                    : `${filters.genre}`}
                </h1>
                <p className="text-sm text-gray-400 dark:text-zinc-400 mt-0.5">
                  {t("homePage.resultsFound", { count: books.length })}
                </p>
              </div>
              <button
                onClick={() => setShowSidebar(true)}
                className="lg:hidden flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:border-gray-400 transition-all"
              >
                <SlidersHorizontal size={14} /> {t("homePage.filters")}
              </button>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-5 flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300 px-4 py-3.5 rounded-xl">
                <span className="text-lg">⚠️</span>
                <div className="flex-1 text-sm">
                  <p className="font-bold">
                    {t("homePage.somethingWentWrong")}
                  </p>
                  <p className="mt-0.5">{error}</p>
                </div>
                <button
                  onClick={() => setError("")}
                  className="text-amber-400 hover:text-amber-600 text-xl leading-none"
                >
                  ×
                </button>
              </div>
            )}

            {/* Book Grid */}
            {loading ? (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
                    : "flex flex-col gap-6 lg:gap-8"
                }
              >
                {[...Array(viewMode === "grid" ? 6 : 4)].map((_, i) => (
                  <BookCardSkeleton key={i} />
                ))}
              </div>
            ) : books.length > 0 ? (
              <>
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
                      : "flex flex-col gap-6 lg:gap-8"
                  }
                >
                  {books.map((book, index) => (
                    <div
                      key={book._id}
                      className={`relative backdrop-blur-sm transition-all duration-500 hover:scale-[1.02] ${index % 2 === 0 ? "even:lg:hover:-translate-y-2" : "odd:lg:hover:translate-y-1"} group animate-fade-in-up`}
                    >
                      <BookCard
                        book={book}
                        viewMode={viewMode}
                        onAddToCart={() => addToCart(book, 1)}
                        onAddToFavorites={() => handleFavorite(book)}
                        isFavorite={favorites.some((f) => f._id === book._id)}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-center items-center gap-3 mt-12 pt-8 border-t border-gray-100 dark:border-slate-800">
                  <button
                    onClick={() =>
                      setFilters({
                        ...filters,
                        page: Math.max(1, filters.page - 1),
                      })
                    }
                    disabled={filters.page === 1}
                    className="px-5 py-2.5 border border-gray-200 dark:border-slate-700 hover:border-gray-400 rounded-xl disabled:opacity-30 text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    ← Prev
                  </button>
                  <span className="text-sm font-bold min-w-[80px] text-center">
                    Page <span className="text-rose-500">{filters.page}</span>
                  </span>
                  <button
                    onClick={() =>
                      setFilters({ ...filters, page: filters.page + 1 })
                    }
                    className="px-5 py-2.5 border border-gray-200 dark:border-slate-700 hover:border-gray-400 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Next →
                  </button>
                </div>
              </>
            ) : (
              <div className="py-20 text-center rounded-2xl bg-gray-50 dark:bg-zinc-900/50 border-2 border-dashed border-gray-200 dark:border-zinc-800">
                <EmptyState
                  title={t("homePage.noBooksFound")}
                  description={t("homePage.tryResettingFilters")}
                  icon="📚"
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const FilterSection = ({ title, icon, open, onToggle, children }) => (
  <div className="rounded-xl border border-gray-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/80 overflow-hidden">
    <button
      onClick={onToggle}
      className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
    >
      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </span>
      <ChevronDown size={13} className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
    {open ? <div className="p-3 border-t border-gray-200 dark:border-zinc-700 animate-fade-in-up">{children}</div> : null}
  </div>
);
