import React, { useEffect } from "react";
import { useAuthStore, useCartStore, useFavoritesStore } from "../stores/index";
import { api } from "../utils/api";
import i18n from "../utils/i18n";

let hasInitializedAuth = false;

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    loading,
    setUser,
    setLoading,
    setError,
    clearAuth,
  } = useAuthStore();

  const syncUserScopedState = (nextUser = null) => {
    const userId = nextUser?.id || nextUser?._id || null;
    useCartStore.getState().setActiveUser(userId);
    useFavoritesStore.getState().setActiveUser(userId);

    const languageKey = userId ? `language:user:${userId}` : "language:guest";
    const fallbackLanguage = localStorage.getItem("language") || "en";
    const nextLanguage =
      localStorage.getItem(languageKey) || (userId ? "en" : fallbackLanguage);

    if (i18n.language !== nextLanguage) {
      i18n.changeLanguage(nextLanguage);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.login({ email, password });
      setUser(response.user);
      syncUserScopedState(response.user);
      return response;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const response = await api.register(data);
      setUser(response.user);
      syncUserScopedState(response.user);
      return response;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await api.logout();
      clearAuth();
      syncUserScopedState(null);
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    setLoading(true);
    try {
      const response = await api.getCurrentUser();
      setUser(response.user);
      syncUserScopedState(response.user);
    } catch (error) {
      clearAuth();
      syncUserScopedState(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasInitializedAuth) {
      hasInitializedAuth = true;
      fetchCurrentUser();
    }
  }, []);

  useEffect(() => {
    syncUserScopedState(isAuthenticated ? user : null);
  }, [isAuthenticated, user?.id, user?._id]);

  return {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    fetchCurrentUser,
    setUser,
  };
};
