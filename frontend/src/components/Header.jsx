import React, { useState, useEffect } from "react";
import i18n from "../utils/i18n";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  LogOut,
  Settings,
  Moon,
  Sun,
  BookOpen,
} from "lucide-react";
import { useAuthStore, useCartStore, useFavoritesStore } from "../stores/index";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../hooks/useAuth";
import { toast } from "./Toast";

// Apply language-specific font class to <html>
const applyLangFont = (lang) => {
  const root = document.documentElement;
  ["lang-ta", "lang-hi", "lang-te", "lang-ml", "lang-en"].forEach((c) =>
    root.classList.remove(c),
  );
  root.classList.add(`lang-${lang}`);
};

export const Header = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { logout } = useAuth();
  const cartItems = useCartStore((state) => state.items);
  const favorites = useFavoritesStore((state) => state.items);
  const { theme, toggleTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentLang, setCurrentLang] = useState(i18n.language || "en");
  const userMenuRef = React.useRef(null);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const favCount = favorites.length;

  // Apply font on mount and on language change
  useEffect(() => {
    applyLangFont(currentLang);
  }, [currentLang]);

  useEffect(() => {
    if (!showUserMenu) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!userMenuRef.current?.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setShowUserMenu(false);
      }
    };

    const autoCloseTimer = setTimeout(() => {
      setShowUserMenu(false);
    }, 10000);

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("touchstart", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      clearTimeout(autoCloseTimer);
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("touchstart", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [showUserMenu]);

  const handleLangChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    setCurrentLang(lang);
  };

  const LANGS = [
    { value: "en", label: "EN" },
    { value: "ta", label: "தமிழ்" },
    { value: "hi", label: "हिं" },
    { value: "te", label: "తె" },
    { value: "ml", label: "മല" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo */}
          <Link to="/?home=1" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center shadow-md">
              <BookOpen size={18} className="text-white" />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-black text-base text-slate-900 dark:text-white tracking-tight">
                MyBook
              </span>
              <span className="text-[9px] font-bold text-orange-500 uppercase tracking-[0.25em]">
                Store
              </span>
            </div>
          </Link>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-transparent hover:border-amber-200 dark:hover:border-amber-500/30 hover:bg-amber-50 dark:hover:bg-amber-900/20 hover:text-amber-500 transition-colors text-gray-400 dark:text-gray-400"
              title="Toggle Theme"
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Language */}
            <select
              value={currentLang}
              onChange={handleLangChange}
              className="text-[11px] font-bold px-2 py-1.5 rounded-lg border border-blue-100 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-200 hover:border-blue-300 transition-colors cursor-pointer outline-none min-w-[44px]"
            >
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>

            {/* Favorites */}
            <button
              onClick={() => navigate("/favorites")}
              className="relative p-2 rounded-lg border border-transparent hover:border-rose-200 dark:hover:border-rose-500/30 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-500 transition-colors text-gray-400 dark:text-gray-400"
              title="Favorites"
            >
              <Heart size={19} />
              {isAuthenticated && favCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] bg-rose-500 text-white text-[9px] font-black flex items-center justify-center rounded-full px-1 border-2 border-white dark:border-zinc-950">
                  {favCount > 99 ? "99+" : favCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => navigate("/cart")}
              className="relative p-2 rounded-lg border border-transparent hover:border-emerald-200 dark:hover:border-emerald-500/30 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-500 transition-colors text-gray-400 dark:text-gray-400"
              title="Cart"
            >
              <ShoppingCart size={19} />
              {isAuthenticated && cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] bg-rose-500 text-white text-[9px] font-black flex items-center justify-center rounded-full px-1 border-2 border-white dark:border-zinc-950">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* User */}
            {isAuthenticated ? (
              <div className="relative ml-1" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 border border-gray-200 dark:border-slate-700 transition-all"
                >
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt="avatar"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-rose-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {(
                        user?.firstName?.[0] ||
                        user?.name?.[0] ||
                        "U"
                      ).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-semibold hidden sm:block max-w-[72px] truncate text-slate-700 dark:text-slate-200">
                    {user?.firstName || user?.name || "User"}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-2xl py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                      <p className="text-sm font-bold truncate">
                        {user?.name ||
                          `${user?.firstName || ""} ${user?.lastName || ""}`}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {user?.email}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        navigate("/profile");
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-6 py-3 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-3"
                    >
                      <User size={14} className="text-gray-400" /> My Profile
                    </button>
                    <button
                      onClick={() => {
                        navigate("/settings");
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-6 py-3 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-3"
                    >
                      <Settings size={14} className="text-gray-400" /> Settings
                    </button>
                    <div className="border-t border-gray-100 dark:border-slate-700 mt-1 pt-1">
                      <button
                        onClick={async () => {
                          try {
                            await logout();
                            toast("Success", "Signed out successfully.", "success");
                          } catch (error) {
                            toast(
                              "Error",
                              error?.message || "Could not sign out. Please try again.",
                              "error",
                            );
                          } finally {
                            setShowUserMenu(false);
                          }
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 flex items-center gap-3"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <button
                  onClick={() => navigate("/login")}
                  className="text-sm font-semibold text-gray-600 dark:text-gray-300 px-5 py-2.5 rounded-lg hover:bg-rose-50 hover:text-rose-600 transition-colors border border-gray-200 dark:border-slate-700"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate("/register")}
                  className="text-sm font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-xl hover:bg-slate-700 dark:hover:bg-gray-100 transition-all shadow-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
