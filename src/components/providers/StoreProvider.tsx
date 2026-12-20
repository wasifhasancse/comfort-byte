"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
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

const CART_KEY = "ai_auto_cart_v1";
const WISHLIST_KEY = "ai_auto_wishlist_v1";
const VEHICLE_KEY = "ai_auto_vehicle_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItemInput[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [vehicle, setVehicleState] = useState<SavedVehicle | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = React.useRef(0);
  const lastToastRef = React.useRef<{ message: string; at: number } | null>(null);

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

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/account/session", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: PublicUser | null };
        setUser(data.user ?? null);
      }
    } catch {
      // ignore session lookup failure
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawCart = window.localStorage.getItem(CART_KEY);
        if (rawCart) setCart(JSON.parse(rawCart) as CartItemInput[]);
        const rawWish = window.localStorage.getItem(WISHLIST_KEY);
        if (rawWish) setWishlist(JSON.parse(rawWish) as string[]);
        const rawVehicle = window.localStorage.getItem(VEHICLE_KEY);
        if (rawVehicle) setVehicleState(JSON.parse(rawVehicle) as SavedVehicle);
      } catch {
        // ignore malformed localStorage
      }
      setHydrated(true);
      void refreshSession();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshSession]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (vehicle) {
        window.localStorage.setItem(VEHICLE_KEY, JSON.stringify(vehicle));
      } else {
        window.localStorage.removeItem(VEHICLE_KEY);
      }
    } catch {
      // ignore storage quota
    }
  }, [vehicle, hydrated]);

  const addToCart = useCallback(
    (item: Omit<CartItemInput, "quantity">, quantity = 1) => {
      const addQty = Math.max(1, quantity);
      setCart((prev) => {
        const idx = prev.findIndex(
          (existing) =>
            existing.productId === item.productId &&
            (existing.variantLabel ?? "") === (item.variantLabel ?? "")
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + addQty };
          return next;
        }
        return [...prev, { ...item, quantity: addQty }];
      });
      notify(`Added ${item.name} to cart.`);
    },
    [notify]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantLabel: string | undefined, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) =>
              !(
                i.productId === productId &&
                (i.variantLabel ?? "") === (variantLabel ?? "")
              )
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId &&
          (i.variantLabel ?? "") === (variantLabel ?? "")
            ? { ...i, quantity }
            : i
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantLabel?: string) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            (i.variantLabel ?? "") === (variantLabel ?? "")
          )
      )
    );
    notify("Item removed from cart.", "info");
  }, [notify]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const exists = wishlist.includes(productId);
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        return [...prev, productId];
      });
      notify(
        exists ? "Removed from wishlist." : "Saved to wishlist.",
        exists ? "info" : "success"
      );
    },
    [wishlist, notify]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const setVehicle = useCallback(
    (next: SavedVehicle | null) => {
      setVehicleState(next);
      if (next) {
        notify(`Vehicle saved: ${next.year} ${next.make} ${next.model}`, "info");
      }
    },
    [notify]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/account/logout", { method: "POST" });
    } catch {
      // ignore network failure
    }
    setUser(null);
    notify("Signed out.", "info");
  }, [notify]);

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
