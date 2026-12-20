"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiChevronDown, FiMenu } from "react-icons/fi";
import { BRANDS, CATEGORIES } from "@/lib/catalog";
import { cn } from "@/lib/format";

type OpenMenu = "all" | "shop" | "categories" | "brands" | null;

export function NavBar() {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState<{ path: string; menu: OpenMenu }>({
    path: pathname,
    menu: null,
  });
  const openMenu: OpenMenu = menuState.path === pathname ? menuState.menu : null;
  const setOpenMenu = (menu: OpenMenu) => setMenuState({ path: pathname, menu });
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuState((curr) => ({ ...curr, menu: null }));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuState((curr) => ({ ...curr, menu: null }));
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggle = (menu: OpenMenu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "inline-flex h-full items-center gap-1 border-b-2 px-1 text-sm font-semibold transition-colors whitespace-nowrap",
      active
        ? "border-brand text-brand"
        : "border-transparent text-ink hover:text-brand"
    );

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className="hidden lg:block bg-bg no-print"
    >
      <div className="site-container flex h-[3.125rem] items-center gap-7">
        {/* All Categories Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("all")}
            aria-expanded={openMenu === "all"}
            className="inline-flex h-9 items-center gap-2.5 rounded-btn bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-hover transition-colors cursor-pointer"
          >
            <FiMenu aria-hidden="true" className="h-4 w-4" />
            <span>All Categories</span>
          </button>

          {openMenu === "all" ? (
            <div className="absolute left-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-card border border-border bg-bg p-2 shadow-menu">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="flex items-center justify-between rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface hover:text-brand transition-colors"
                >
                  <span>{cat.name}</span>
                </Link>
              ))}
              <div className="mt-1 border-t border-border pt-1">
                <Link
                  href="/categories"
                  className="block rounded-btn px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft transition-colors"
                >
                  View All Categories
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        {/* Center links */}
        <div className="flex h-full items-center gap-7">
          <Link href="/" className={navLinkClass(pathname === "/")}>
            Home
          </Link>

          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggle("shop")}
              aria-expanded={openMenu === "shop"}
              className={cn(navLinkClass(pathname.startsWith("/shop")), "cursor-pointer")}
            >
              <span>Shop</span>
              <FiChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            {openMenu === "shop" ? (
              <div className="absolute left-0 top-full z-50 w-56 rounded-b-card border border-t-0 border-border bg-bg p-2 shadow-menu">
                <Link href="/shop" className="block rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface">
                  All Auto Parts
                </Link>
                <Link href="/shop?collection=performance" className="block rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface">
                  Performance Parts
                </Link>
                <Link href="/shop?collection=maintenance" className="block rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface">
                  Maintenance & Service
                </Link>
                <Link href="/shop?collection=lighting" className="block rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface">
                  Lighting Upgrades
                </Link>
                <Link href="/shop?bestseller=true" className="block rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface">
                  Best Selling Parts
                </Link>
              </div>
            ) : null}
          </div>

          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggle("categories")}
              aria-expanded={openMenu === "categories"}
              className={cn(navLinkClass(pathname.startsWith("/categories")), "cursor-pointer")}
            >
              <span>Categories</span>
              <FiChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            {openMenu === "categories" ? (
              <div className="absolute left-0 top-full z-50 grid w-[26rem] grid-cols-2 gap-1 rounded-b-card border border-t-0 border-border bg-bg p-3 shadow-menu">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    className="rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface hover:text-brand transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggle("brands")}
              aria-expanded={openMenu === "brands"}
              className={cn(navLinkClass(pathname.startsWith("/brands")), "cursor-pointer")}
            >
              <span>Brands</span>
              <FiChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            {openMenu === "brands" ? (
              <div className="absolute left-0 top-full z-50 grid w-80 grid-cols-2 gap-1 rounded-b-card border border-t-0 border-border bg-bg p-3 shadow-menu">
                {BRANDS.map((brand) => (
                  <Link
                    key={brand.slug}
                    href={`/brands/${brand.slug}`}
                    className="rounded-btn px-3 py-2 text-sm text-ink hover:bg-surface hover:text-brand transition-colors"
                  >
                    {brand.name}
                  </Link>
                ))}
                <Link
                  href="/brands"
                  className="col-span-2 mt-1 border-t border-border px-3 pt-2 pb-1 text-xs font-semibold text-brand hover:underline"
                >
                  View All Brands
                </Link>
              </div>
            ) : null}
          </div>

          <Link href="/deals" className={navLinkClass(pathname.startsWith("/deals"))}>
            Deals
          </Link>
          <Link href="/about" className={navLinkClass(pathname.startsWith("/about"))}>
            About
          </Link>
          <Link href="/support" className={navLinkClass(pathname.startsWith("/support"))}>
            Support
          </Link>
          <Link href="/contact" className={navLinkClass(pathname.startsWith("/contact"))}>
            Contact
          </Link>
        </div>
      </div>
    </nav>
  );
}
