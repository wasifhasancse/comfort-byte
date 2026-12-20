"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiHeart, FiMenu, FiSearch, FiShoppingCart, FiUser, FiX } from "react-icons/fi";
import { Logo } from "@/components/layout/Logo";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { CartPopup, WishlistPopup } from "@/components/layout/HeaderPopups";
import { Tooltip } from "@/components/ui/Tooltip";
import { useStore } from "@/components/providers/StoreProvider";

type OpenPopup = "wishlist" | "cart" | null;

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isClient = useIsClient();
  const { cartCount, wishlistCount, user } = useStore();
  const safeCartCount = isClient ? cartCount : 0;
  const safeWishlistCount = isClient ? wishlistCount : 0;
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popupState, setPopupState] = useState<{ path: string; popup: OpenPopup }>({
    path: pathname,
    popup: null,
  });
  const actionsRef = useRef<HTMLDivElement>(null);

  const openPopup: OpenPopup = popupState.path === pathname ? popupState.popup : null;
  const closePopup = () => setPopupState({ path: pathname, popup: null });
  const togglePopup = (target: OpenPopup) =>
    setPopupState({ path: pathname, popup: openPopup === target ? null : target });

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setPopupState((curr) => ({ ...curr, popup: null }));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopupState((curr) => ({ ...curr, popup: null }));
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border lg:border-b-0 bg-bg no-print">
      <div className="site-container flex h-[4.5rem] md:h-[4.75rem] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-btn border border-border text-ink hover:bg-surface cursor-pointer"
          >
            <FiMenu aria-hidden="true" className="h-5 w-5" />
          </button>
          <Logo />
        </div>

        {/* Desktop Search — single seamless pill border on focus-within */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden md:flex flex-1 max-w-xl items-center rounded-full border border-border-strong bg-surface transition-colors duration-150 focus-within:border-brand focus-within:bg-bg overflow-hidden"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for parts, brands, OEM number..."
            aria-label="Search for parts, brands, OEM number"
            className="h-10.5 flex-1 bg-transparent pl-5 pr-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-ink mr-1 cursor-pointer"
            >
              <FiX aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex h-10.5 w-14 shrink-0 items-center justify-center bg-brand text-on-brand hover:bg-brand-hover transition-colors cursor-pointer"
          >
            <FiSearch aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        </form>

        {/* Actions */}
        <div ref={actionsRef} className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {user?.role === "admin" ? (
            <Tooltip label="Open Admin Console" side="bottom">
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center rounded-btn border border-brand-border bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-on-brand transition-colors"
              >
                Admin
              </Link>
            </Tooltip>
          ) : null}

          <Tooltip label={user ? "Account Dashboard" : "Sign In"} side="bottom">
            <Link
              href={user ? "/account" : "/auth/login"}
              className="inline-flex items-center gap-2 rounded-btn px-2 py-1.5 text-ink hover:bg-surface transition-colors"
            >
              <FiUser aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="hidden xl:flex flex-col leading-tight text-left">
                <span className="text-[11px] text-ink-muted">
                  {user ? "Hello," : "Sign In"}
                </span>
                <span className="text-xs font-semibold text-ink max-w-28 truncate">
                  {user ? user.name.split(" ")[0] : "Account"}
                </span>
              </span>
            </Link>
          </Tooltip>

          {/* Wishlist Popup Trigger */}
          <div className="relative">
            <Tooltip label="Saved Wishlist" side="bottom" align="end" disabled={openPopup === "wishlist"}>
              <button
                type="button"
                onClick={() => togglePopup("wishlist")}
                aria-expanded={openPopup === "wishlist"}
                aria-label={`Wishlist (${safeWishlistCount} ${safeWishlistCount === 1 ? "item" : "items"})`}
                className="relative inline-flex items-center gap-1.5 rounded-btn px-2 py-1.5 text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <FiHeart aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="hidden xl:inline text-xs font-semibold text-ink">
                  Wishlist
                </span>
                {safeWishlistCount > 0 ? (
                  <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-surface-dark px-1 text-[10px] font-bold text-ink-inverse">
                    {safeWishlistCount}
                  </span>
                ) : null}
              </button>
            </Tooltip>
            {openPopup === "wishlist" ? <WishlistPopup onClose={closePopup} /> : null}
          </div>

          {/* Cart Popup Trigger */}
          <div className="relative">
            <Tooltip label="Shopping Cart" side="bottom" align="end" disabled={openPopup === "cart"}>
              <button
                type="button"
                onClick={() => togglePopup("cart")}
                aria-expanded={openPopup === "cart"}
                aria-label={`Cart (${safeCartCount} ${safeCartCount === 1 ? "item" : "items"})`}
                className="relative inline-flex items-center gap-1.5 rounded-btn px-2 py-1.5 text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <FiShoppingCart aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span className="hidden xl:inline text-xs font-semibold text-ink">
                  Cart
                </span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-on-brand">
                  {safeCartCount}
                </span>
              </button>
            </Tooltip>
            {openPopup === "cart" ? <CartPopup onClose={closePopup} /> : null}
          </div>
        </div>
      </div>

      {/* Mobile Search — seamless pill */}
      <div className="md:hidden border-t border-border px-4 py-2.5 bg-bg">
        <form
          onSubmit={handleSearch}
          role="search"
          className="flex items-center rounded-full border border-border-strong bg-surface transition-colors focus-within:border-brand focus-within:bg-bg overflow-hidden"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search parts, brands, OEM..."
            aria-label="Search parts"
            className="h-9.5 flex-1 bg-transparent pl-4 pr-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-ink mr-1 cursor-pointer"
            >
              <FiX aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex h-9.5 w-12 shrink-0 items-center justify-center bg-brand text-on-brand cursor-pointer"
          >
            <FiSearch aria-hidden="true" className="h-4 w-4" />
          </button>
        </form>
      </div>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </header>
  );
}
