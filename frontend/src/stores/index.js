import { create } from "zustand";
import { persist } from "zustand/middleware";

const GUEST_KEY = "guest";
const getAuthUserId = () => {
  const user = useAuthStore.getState().user;
  return user?.id || user?._id || null;
};
const toUserBucketKey = (userId) => (userId ? `user:${userId}` : GUEST_KEY);
const getCurrentUserBucketKey = () =>
  toUserBucketKey(getAuthUserId());
const calculateCartTotal = (items = []) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      clearAuth: () =>
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        }),
    }),
    {
      name: "auth-storage",
    },
  ),
);

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      activeUserKey: GUEST_KEY,
      buckets: {},

      setActiveUser: (userId) =>
        set((state) => {
          const nextUserKey = toUserBucketKey(userId);
          const existingBuckets = state.buckets || {};
          const hasBuckets = Object.keys(existingBuckets).length > 0;
          const migratedBuckets =
            !hasBuckets && Array.isArray(state.items) && state.items.length > 0
              ? { ...existingBuckets, [GUEST_KEY]: state.items }
              : existingBuckets;
          const userItems = migratedBuckets[nextUserKey] || [];
          return {
            buckets: migratedBuckets,
            activeUserKey: nextUserKey,
            items: userItems,
            total: calculateCartTotal(userItems),
          };
        }),

      addItem: (book, quantity = 1) =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const bucketItems = state.buckets?.[activeKey] || state.items || [];
          const existingItem = bucketItems.find(
            (item) => item._id === book._id,
          );
          let newItems;
          if (existingItem) {
            newItems = bucketItems.map((item) =>
              item._id === book._id
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            );
          } else {
            newItems = [...bucketItems, { ...book, quantity }];
          }
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: newItems };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: newItems,
            total: calculateCartTotal(newItems),
          };
        }),

      removeItem: (bookId) =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const bucketItems = state.buckets?.[activeKey] || state.items || [];
          const newItems = bucketItems.filter((item) => item._id !== bookId);
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: newItems };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: newItems,
            total: calculateCartTotal(newItems),
          };
        }),

      updateQuantity: (bookId, quantity) =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const bucketItems = state.buckets?.[activeKey] || state.items || [];
          const newItems = bucketItems.map((item) =>
            item._id === bookId
              ? { ...item, quantity: Math.max(1, quantity) }
              : item,
          );
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: newItems };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: newItems,
            total: calculateCartTotal(newItems),
          };
        }),

      clearCart: () =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: [] };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: [],
            total: 0,
          };
        }),

      getCartCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "cart-storage",
    },
  ),
);

export const useFavoritesStore = create(
  persist(
    (set) => ({
      items: [],
      activeUserKey: GUEST_KEY,
      buckets: {},

      setActiveUser: (userId) =>
        set((state) => {
          const nextUserKey = toUserBucketKey(userId);
          const existingBuckets = state.buckets || {};
          const hasBuckets = Object.keys(existingBuckets).length > 0;
          const migratedBuckets =
            !hasBuckets && Array.isArray(state.items) && state.items.length > 0
              ? { ...existingBuckets, [GUEST_KEY]: state.items }
              : existingBuckets;
          return {
            buckets: migratedBuckets,
            activeUserKey: nextUserKey,
            items: migratedBuckets[nextUserKey] || [],
          };
        }),

      addFavorite: (book) =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const bucketItems = state.buckets?.[activeKey] || state.items || [];
          if (!bucketItems.find((item) => item._id === book._id)) {
            const newItems = [...bucketItems, book];
            const nextBuckets = { ...(state.buckets || {}), [activeKey]: newItems };
            return {
              buckets: nextBuckets,
              activeUserKey: activeKey,
              items: newItems,
            };
          }
          return state;
        }),

      removeFavorite: (bookId) =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const bucketItems = state.buckets?.[activeKey] || state.items || [];
          const newItems = bucketItems.filter((item) => item._id !== bookId);
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: newItems };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: newItems,
          };
        }),

      isFavorite: (bookId) => {
        const state = useFavoritesStore.getState();
        return state.items.some((item) => item._id === bookId);
      },

      clearFavorites: () =>
        set((state) => {
          const activeKey = state.activeUserKey || getCurrentUserBucketKey();
          const nextBuckets = { ...(state.buckets || {}), [activeKey]: [] };
          return {
            buckets: nextBuckets,
            activeUserKey: activeKey,
            items: [],
          };
        }),
    }),
    {
      name: "favorites-storage",
    },
  ),
);
