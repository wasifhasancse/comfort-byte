"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiX } from "react-icons/fi";
import { CATEGORIES, STORE_INFO } from "@/lib/catalog";
import { Logo } from "@/components/layout/Logo";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All Parts" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/deals", label: "Deals & Offers" },
  { href: "/about", label: "About" },
  { href: "/support", label: "Support & Tracking" },
  { href: "/contact", label: "Contact" },
];

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const pathname = usePathname();

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-surface-dark/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Mobile menu"
        className="custom-scrollbar relative flex w-80 max-w-[85vw] flex-col bg-bg border-r border-border h-full overflow-y-auto overscroll-contain"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-border text-ink cursor-pointer"
          >
            <FiX aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          <div className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Navigation
            </p>
            {PRIMARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-btn px-3 py-2 text-sm font-medium text-ink hover:bg-surface hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Popular Categories
            </p>
            {CATEGORIES.slice(0, 7).map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="block rounded-btn px-3 py-2 text-sm text-ink-secondary hover:bg-surface hover:text-ink"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="border-t border-border pt-4 px-3 text-xs text-ink-muted space-y-1">
            <p className="font-semibold text-ink">{STORE_INFO.phone}</p>
            <p>{STORE_INFO.city}</p>
            <p>{STORE_INFO.hours}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
