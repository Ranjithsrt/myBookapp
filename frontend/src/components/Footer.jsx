import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Twitter,
  Facebook,
  Instagram,
  Home,
  Info,
  Phone,
  MessageCircle,
  LogIn,
  UserPlus,
  UserCircle,
} from "lucide-react";

// WhatsApp Logo approximation
const WhatsappIcon = ({ size = 20, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a5.8 5.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.449-4.436 9.883-9.885 9.885m8.413-18.297A11.81 11.81 0 0 0 12.052 0C5.451 0 .08 5.37.079 11.971c0 2.112.55 4.175 1.597 5.992L0 24l6.196-1.625c1.768.96 3.755 1.465 5.849 1.466h.005c6.598 0 11.97-5.372 11.973-11.974a11.83 11.83 0 0 0-3.559-8.483" />
  </svg>
);

export const Footer = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-gray-100 dark:border-zinc-800 pt-12 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* About */}
          <div className="col-span-1 md:col-span-1">
            <Link
              to="/?home=1"
              className="text-lg font-bold mb-4 flex items-center gap-2 w-fit hover:opacity-90 transition-opacity"
            >
              <span className="bg-primary-500 text-white w-8 h-8 flex items-center justify-center rounded-lg text-sm">
                B
              </span>
              {t("common.appName")}
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              Your trusted destination for discovering the best books.
              High-quality collection across all genres.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 px-3">
              Explore
            </h4>
            <ul className="space-y-3 text-sm font-medium dark:text-white">
              <li>
                <button
                  onClick={() => navigate("/?home=1")}
                  className="w-full text-left px-5 py-3 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <Home size={16} />
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/about")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <Info size={16} />
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/contact")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <Phone size={16} />
                  Contact
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/feedback")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <MessageCircle size={16} />
                  Feedback
                </button>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 px-3">
              Account
            </h4>
            <ul className="space-y-1 text-sm font-medium dark:text-white">
              <li>
                <button
                  onClick={() => navigate("/login")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <LogIn size={16} />
                  Login
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/register")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <UserPlus size={16} />
                  Register
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/profile")}
                  className="w-full text-left px-3 py-2 rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/10 hover:shadow-sm dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 dark:hover:text-white hover:text-slate-900 backdrop-blur-md flex items-center gap-2"
                >
                  <UserCircle size={16} />
                  My Profile
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 px-2">
              Connect
            </h4>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://facebook.com"
                className="w-11 h-11 bg-black/5 dark:bg-white/5 flex items-center justify-center rounded-2xl hover:bg-white dark:hover:bg-zinc-800 hover:shadow-lg dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 text-gray-500 hover:text-blue-500 dark:text-zinc-300 dark:hover:text-blue-400 group border border-transparent dark:border-white/5 hover:border-blue-500/20 backdrop-blur-md"
              >
                <Facebook
                  className="group-hover:scale-110 transition-transform"
                  size={20}
                />
              </a>
              <a
                href="https://twitter.com"
                className="w-11 h-11 bg-black/5 dark:bg-white/5 flex items-center justify-center rounded-2xl hover:bg-white dark:hover:bg-zinc-800 hover:shadow-lg dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 text-gray-500 hover:text-sky-500 dark:text-zinc-300 dark:hover:text-sky-400 group border border-transparent dark:border-white/5 hover:border-sky-500/20 backdrop-blur-md"
              >
                <Twitter
                  className="group-hover:scale-110 transition-transform"
                  size={20}
                />
              </a>
              <a
                href="https://instagram.com"
                className="w-11 h-11 bg-black/5 dark:bg-white/5 flex items-center justify-center rounded-2xl hover:bg-white dark:hover:bg-zinc-800 hover:shadow-lg dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 text-gray-500 hover:text-pink-500 dark:text-zinc-300 dark:hover:text-pink-400 group border border-transparent dark:border-white/5 hover:border-pink-500/20 backdrop-blur-md"
              >
                <Instagram
                  className="group-hover:scale-110 transition-transform"
                  size={20}
                />
              </a>
              <a
                href="https://whatsapp.com"
                className="w-11 h-11 bg-black/5 dark:bg-white/5 flex items-center justify-center rounded-2xl hover:bg-white dark:hover:bg-zinc-800 hover:shadow-lg dark:hover:shadow-white/5 hover:-translate-y-0.5 transition-all duration-300 text-gray-500 hover:text-emerald-500 dark:text-zinc-300 dark:hover:text-emerald-400 group border border-transparent dark:border-white/5 hover:border-emerald-500/20 backdrop-blur-md"
              >
                <WhatsappIcon
                  className="group-hover:scale-110 transition-transform"
                  size={21}
                />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs font-medium text-gray-400 dark:text-white px-2">
            © 2026 {t("common.appName")}. All rights reserved.
          </p>
          <div className="flex gap-2 text-xs text-gray-400 dark:text-white font-medium">
            <a
              href="#"
              className="px-3 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 hover:backdrop-blur-md transition-all duration-300 dark:hover:text-white"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="px-3 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 hover:backdrop-blur-md transition-all duration-300 dark:hover:text-white"
            >
              Terms of Use
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
