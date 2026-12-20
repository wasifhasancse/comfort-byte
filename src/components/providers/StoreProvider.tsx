"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { CartItemInput, PublicUser } from "@/types";

export interface SavedVehicle {
  make: string;
  model: string;
  year: number;
}

export interface ToastItem {
  id: string;
  message: string;
  type: "success" | "info" | "error";
}

interface StoreContextValue {
  hydrated: boolean;
  cart: CartItemInput[];
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  wishlistCount: number;
  vehicle: SavedVehicle | null;
  user: PublicUser | null;
  authLoading: boolean;
  toasts: ToastItem[];
  addToCart: (item: Omit<CartItemInput, "quantity">, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantLabel: string | undefined, quantity: number) => void;
  removeFromCart: (productId: string, variantLabel?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  setVehicle: (vehicle: SavedVehicle | null) => void;
  refreshSession: () => Promise<void>;
  setUser: (user: PublicUser | null) => void;
  logout: () => Promise<void>;
  notify: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;
}

// Legacy shared keys cleared on boot so prior cross-account data cannot leak
const LEGACY_KEYS = ["ai_auto_cart_v1", "ai_auto_wishlist_v1", "ai_auto_vehicle_v1"];

// Guest-only storage keys (never used when authenticated)
const GUEST_CART_KEY = "ai_auto_cart_guest_v2";
const GUEST_WISHLIST_KEY = "ai_auto_wishlist_guest_v2";
const GUEST_VEHICLE_KEY = "ai_auto_vehicle_guest_v2";

function clearAllLocalShoppingStorage() {
  try {
    for (const key of LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
    window.localStorage.removeItem(GUEST_CART_KEY);
    window.localStorage.removeItem(GUEST_WISHLIST_KEY);
    window.localStorage.removeItem(GUEST_VEHICLE_KEY);
  } catch {
    // ignore storage errors
  }
}

function readGuestJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItemInput[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [vehicle, setVehicleState] = useState<SavedVehicle | null>(null);
  const [user, setUserState] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toastSeqRef = useRef(0);
  const lastToastRef = useRef<{ message: string; at: number } | null>(null);
  const userRef = useRef<PublicUser | null>(null);
  const activeOwnerRef = useRef<string>("guest");
  const cartRef = useRef<CartItemInput[]>([]);
  const wishlistRef = useRef<string[]>([]);
  const loadSeqRef = useRef(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, type: ToastItem["type"] = "success") => {
      const now = Date.now();
      if (
        lastToastRef.current &&
        lastToastRef.current.message === message &&
        now - lastToastRef.current.at < 300
      ) {
        return;
      }
      lastToastRef.current = { message, at: now };
      toastSeqRef.current += 1;
      const id = `toast-${toastSeqRef.current}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const applyCart = useCallback((next: CartItemInput[]) => {
    cartRef.current = next;
    setCart(next);
  }, []);

  const applyWishlist = useCallback((next: string[]) => {
    wishlistRef.current = next;
    setWishlist(next);
  }, []);

  const persistCart = useCallback((next: CartItemInput[]) => {
    const activeUser = userRef.current;
    if (activeUser) {
      void fetch("/api/account/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      }).catch(() => {
        // ignore transient network failure
      });
      return;
    }
    try {
      window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  }, []);

  const persistWishlist = useCallback((next: string[]) => {
    const activeUser = userRef.current;
    if (activeUser) {
      void fetch("/api/account/wishlist", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      }).catch(() => {
        // ignore transient network failure
      });
      return;
    }
    try {
      window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  }, []);

  const loadAccountShoppingState = useCallback(
    async (accountUser: PublicUser) => {
      const seq = ++loadSeqRef.current;
      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/account/cart", { cache: "no-store" }),
          fetch("/api/account/wishlist", { cache: "no-store" }),
        ]);
        if (seq !== loadSeqRef.current || activeOwnerRef.current !== accountUser.id) {
          return;
        }
        const nextCart = cartRes.ok
          ? ((await cartRes.json()) as { cart?: CartItemInput[] }).cart ?? []
          : [];
        const nextWish = wishRes.ok
          ? ((await wishRes.json()) as { wishlist?: string[] }).wishlist ?? []
          : [];
        applyCart(Array.isArray(nextCart) ? nextCart : []);
        applyWishlist(Array.isArray(nextWish) ? nextWish : []);
      } catch {
        // leave empty on failure so prior account data is never shown
      }
    },
    [applyCart, applyWishlist]
  );

  const setUser = useCallback(
    (nextUser: PublicUser | null) => {
      const prevOwner = activeOwnerRef.current;
      userRef.current = nextUser;
      setUserState(nextUser);

      if (!nextUser) {
        loadSeqRef.current += 1;
        activeOwnerRef.current = "guest";
        applyCart([]);
        applyWishlist([]);
        setVehicleState(null);
        clearAllLocalShoppingStorage();
        return;
      }

      if (prevOwner !== nextUser.id) {
        // Switching accounts or signing in: isolate completely from previous state
        activeOwnerRef.current = nextUser.id;
        applyCart([]);
        applyWishlist([]);
        setVehicleState(nextUser.savedVehicles?.[0] ?? null);
        clearAllLocalShoppingStorage();
        void loadAccountShoppingState(nextUser);
      }
    },
    [applyCart, applyWishlist, loadAccountShoppingState]
  );

  const refreshSession = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    try {
      const res = await fetch("/api/account/session", { cache: "no-store" });
      if (seq !== loadSeqRef.current) return;
      if (res.ok) {
        const data = (await res.json()) as { user: PublicUser | null };
        if (data.user) {
          userRef.current = data.user;
          activeOwnerRef.current = data.user.id;
          setUserState(data.user);
          setVehicleState(data.user.savedVehicles?.[0] ?? null);
          clearAllLocalShoppingStorage();
          await loadAccountShoppingState(data.user);
          return;
        }
      }
      // Signed out: use isolated guest-only storage
      userRef.current = null;
      activeOwnerRef.current = "guest";
      setUserState(null);
      applyCart(readGuestJson<CartItemInput[]>(GUEST_CART_KEY, []));
      applyWishlist(readGuestJson<string[]>(GUEST_WISHLIST_KEY, []));
      setVehicleState(readGuestJson<SavedVehicle | null>(GUEST_VEHICLE_KEY, null));
    } catch {
      userRef.current = null;
      activeOwnerRef.current = "guest";
      setUserState(null);
    } finally {
      setAuthLoading(false);
    }
  }, [applyCart, applyWishlist, loadAccountShoppingState]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        for (const key of LEGACY_KEYS) {
          window.localStorage.removeItem(key);
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
      void refreshSession();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshSession]);

  const addToCart = useCallback(
    (item: Omit<CartItemInput, "quantity">, quantity = 1) => {
      const addQty = Math.max(1, quantity);
      const prev = cartRef.current;
      const idx = prev.findIndex(
        (existing) =>
          existing.productId === item.productId &&
          (existing.variantLabel ?? "") === (item.variantLabel ?? "")
      );
      const next =
        idx >= 0
          ? prev.map((entry, i) =>
              i === idx ? { ...entry, quantity: entry.quantity + addQty } : entry
            )
          : [...prev, { ...item, quantity: addQty }];
      applyCart(next);
      persistCart(next);
      notify(`Added ${item.name} to cart.`);
    },
    [applyCart, persistCart, notify]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantLabel: string | undefined, quantity: number) => {
      const prev = cartRef.current;
      const next =
        quantity <= 0
          ? prev.filter(
              (i) =>
                !(
                  i.productId === productId &&
                  (i.variantLabel ?? "") === (variantLabel ?? "")
                )
            )
          : prev.map((i) =>
              i.productId === productId &&
              (i.variantLabel ?? "") === (variantLabel ?? "")
                ? { ...i, quantity }
                : i
            );
      applyCart(next);
      persistCart(next);
    },
    [applyCart, persistCart]
  );

  const removeFromCart = useCallback(
    (productId: string, variantLabel?: string) => {
      const next = cartRef.current.filter(
        (i) =>
          !(
            i.productId === productId &&
            (i.variantLabel ?? "") === (variantLabel ?? "")
          )
      );
      applyCart(next);
      persistCart(next);
      notify("Item removed from cart.", "info");
    },
    [applyCart, persistCart, notify]
  );

  const clearCart = useCallback(() => {
    applyCart([]);
    persistCart([]);
  }, [applyCart, persistCart]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const prev = wishlistRef.current;
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      applyWishlist(next);
      persistWishlist(next);
      notify(
        exists ? "Removed from wishlist." : "Saved to wishlist.",
        exists ? "info" : "success"
      );
    },
    [applyWishlist, persistWishlist, notify]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const setVehicle = useCallback(
    (next: SavedVehicle | null) => {
      setVehicleState(next);
      if (!userRef.current) {
        try {
          if (next) {
            window.localStorage.setItem(GUEST_VEHICLE_KEY, JSON.stringify(next));
          } else {
            window.localStorage.removeItem(GUEST_VEHICLE_KEY);
          }
        } catch {
          // ignore storage quota
        }
      }
      if (next) {
        notify(`Vehicle saved: ${next.year} ${next.make} ${next.model}`, "info");
      }
    },
    [notify]
  );

  const logout = useCallback(async () => {
    loadSeqRef.current += 1;
    try {
      await fetch("/api/account/logout", { method: "POST" });
    } catch {
      // ignore network failure
    }
    userRef.current = null;
    activeOwnerRef.current = "guest";
    setUserState(null);
    applyCart([]);
    applyWishlist([]);
    setVehicleState(null);
    clearAllLocalShoppingStorage();
    notify("Signed out.", "info");
  }, [applyCart, applyWishlist, notify]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => Number(cart.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      wishlistCount: wishlist.length,
      vehicle,
      user,
      authLoading,
      toasts,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      setVehicle,
      refreshSession,
      setUser,
      logout,
      notify,
      dismissToast,
    }),
    [
      hydrated,
      cart,
      cartCount,
      cartSubtotal,
      wishlist,
      vehicle,
      user,
      authLoading,
      toasts,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      setVehicle,
      refreshSession,
      setUser,
      logout,
      notify,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider.");
  }
  return ctx;
}
