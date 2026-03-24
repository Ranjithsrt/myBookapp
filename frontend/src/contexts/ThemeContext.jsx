import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuthStore } from "../stores/index";

const ThemeContext = createContext(undefined);

const getThemeStorageKey = (userId) =>
  userId ? `theme:user:${userId}` : "theme:guest";

export const ThemeProvider = ({ children }) => {
  const userId = useAuthStore(
    (state) => state.user?.id || state.user?._id || null,
  );
  const activeThemeKey = getThemeStorageKey(userId);
  const [theme, setTheme] = useState(() => {
    const stored =
      localStorage.getItem("theme:guest") || localStorage.getItem("theme");
    if (stored) return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });
  const [hydratedThemeKey, setHydratedThemeKey] = useState(activeThemeKey);

  useEffect(() => {
    const storedForUser = localStorage.getItem(activeThemeKey);
    const fallback =
      !userId ? localStorage.getItem("theme") : null;
    const nextTheme =
      storedForUser ||
      fallback ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");

    setTheme(nextTheme);
    setHydratedThemeKey(activeThemeKey);
  }, [activeThemeKey, userId]);

  useEffect(() => {
    if (hydratedThemeKey !== activeThemeKey) return;

    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(activeThemeKey, theme);
    if (!userId) {
      localStorage.setItem("theme", theme);
    }
  }, [theme, activeThemeKey, hydratedThemeKey, userId]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
