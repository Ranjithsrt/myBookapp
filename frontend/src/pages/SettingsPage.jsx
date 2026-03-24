import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import i18n from "../utils/i18n";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const LANGS = [
  { value: "en", label: "English" },
  { value: "ta", label: "Tamil" },
  { value: "hi", label: "Hindi" },
  { value: "te", label: "Telugu" },
  { value: "ml", label: "Malayalam" },
];

export const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lang, setLang] = React.useState(i18n.language || "en");

  const onLanguageChange = (event) => {
    const nextLang = event.target.value;
    setLang(nextLang);
    i18n.changeLanguage(nextLang);
  };

  React.useEffect(() => {
    const handleLanguageChange = (lng) => setLang(lng || "en");
    i18n.on("languageChanged", handleLanguageChange);
    return () => {
      i18n.off("languageChanged", handleLanguageChange);
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Settings</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
        Manage theme and language preferences.
      </p>

      <div className="space-y-6">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-3">Theme</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Current mode: <span className="font-semibold">{theme}</span>
          </p>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold hover:opacity-90 transition-opacity"
          >
            Toggle Theme
          </button>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-3">Language</h2>
          <select
            value={lang}
            onChange={onLanguageChange}
            className="w-full sm:w-64 px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
          >
            {LANGS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-3">Profile</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Signed in as {user?.email || "user"}.
          </p>
          <button
            onClick={() => navigate("/profile")}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 font-semibold hover:border-gray-500 transition-colors"
          >
            Open Profile
          </button>
        </div>
      </div>
    </div>
  );
};
