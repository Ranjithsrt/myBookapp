import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslation from "../locales/en/translation.json";
import taTranslation from "../locales/ta/translation.json";
import hiTranslation from "../locales/hi/translation.json";
import teTranslation from "../locales/te/translation.json";
import mlTranslation from "../locales/ml/translation.json";

const getCurrentUserId = () => {
  try {
    const raw = localStorage.getItem("auth-storage");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.user?.id || parsed?.state?.user?._id || null;
  } catch {
    return null;
  }
};

const getLanguageStorageKey = (userId) =>
  userId ? `language:user:${userId}` : "language:guest";

const resolveInitialLanguage = () => {
  const userId = getCurrentUserId();
  const scopedLanguage = localStorage.getItem(getLanguageStorageKey(userId));
  if (scopedLanguage) return scopedLanguage;
  if (!userId) return localStorage.getItem("language") || "en";
  return "en";
};

const savedLanguage = resolveInitialLanguage();

// Silence i18next banner/log noise in development.
i18n.use({
  type: "logger",
  log: () => {},
  warn: () => {},
  error: () => {},
});

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    ta: { translation: taTranslation },
    hi: { translation: hiTranslation },
    te: { translation: teTranslation },
    ml: { translation: mlTranslation },
  },
  lng: savedLanguage,
  fallbackLng: "en",
  debug: false,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (lng) => {
  const userId = getCurrentUserId();
  localStorage.setItem(getLanguageStorageKey(userId), lng);
  if (!userId) {
    localStorage.setItem("language", lng);
  }
});

export default i18n;
