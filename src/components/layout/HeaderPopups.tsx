"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiArrowRight,
  FiHeart,
  FiShoppingBag,
  FiShoppingCart,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import type { Product } from "@/types";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function WishlistPopup({ onClose }: { onClose: () => void }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(wishlist.length > 0);

  useEffect(() => {
    if (wishlist.length === 0) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/products?limit=48", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as { items?: Product[] };
          setProducts(data.items ?? []);
        }
      } catch {
        // ignore transient fetch errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [wishlist.length]);

  const saved = products.filter((p) => wishlist.includes(p.id));
  const preview = saved.slice(0, 4);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-surface-dark/25 sm:hidden"
      />
      <div
        role="dialog"
        aria-label="Wishlist preview"
        className="fixed inset-x-3 top-[4.5rem] z-50 flex max-h-[calc(100dvh-6rem)] flex-col rounded-panel border border-border bg-bg shadow-menu sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+0.75rem)] sm:max-h-none sm:w-[24.5rem]"
      >
        {/* Desktop pointer caret */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -top-1.5 right-6 h-3 w-3 rotate-45 border-l border-t border-border bg-bg"
        />

        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-border px-4 py-3.5 rounded-t-panel bg-bg">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border bg-surface text-brand">
              <FiHeart aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-ink leading-tight">Wishlist</p>
                <Badge tone="neutral">{wishlist.length}</Badge>
              </div>
              <p className="text-[11px] text-ink-muted leading-tight mt-0.5">
                Saved for quick ordering
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist popup"
            className="inline-flex h-8 w-8 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="custom-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 py-2 sm:max-h-80">
          {wishlist.length === 0 ? (
            <div className="py-9 text-center space-y-2.5">
              <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink-muted">
                <FiHeart aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold text-ink">Your wishlist is empty</p>
              <p className="mx-auto max-w-[15rem] text-xs text-ink-muted leading-relaxed">
                Save parts while browsing to compare options or order them later.
              </p>
            </div>
          ) : loading ? (
            <div className="space-y-3 py-2">
              {[0, 1].map((idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-card border border-border p-2.5">
                  <Skeleton className="h-14 w-16 rounded-btn shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-3/4 rounded-btn" />
                    <Skeleton className="h-3 w-1/3 rounded-btn" />
                  </div>
                </div>
              ))}
            </div>
          ) : preview.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-muted">
              Open the full wishlist page to view your saved parts.
            </p>
          ) : (
            <ul className="space-y-2.5 py-2">
              {preview.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center gap-3 rounded-card border border-border bg-bg p-2.5 transition-colors hover:border-border-strong"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="relative h-14 w-16 shrink-0 overflow-hidden rounded-btn border border-border bg-surface"
                  >
                    <Image
                      src={product.images[0] ?? "/images/part-brakes.jpg"}
                      alt={product.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={onClose}
                      className="block truncate text-xs font-bold text-ink hover:text-brand"
                    >
                      {product.name}
                    </Link>
                    <p className="text-[11px] text-ink-muted truncate">{product.brandName}</p>
                    <p className="text-xs font-extrabold text-brand">
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Remove ${product.name} from wishlist`}
                      onClick={() => toggleWishlist(product.id)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-brand transition-colors cursor-pointer"
                    >
                      <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Add ${product.name} to cart`}
                      disabled={product.stock === 0}
                      onClick={() =>
                        addToCart(
                          {
                            productId: product.id,
                            slug: product.slug,
                            name: product.name,
                            price: product.price,
                            variantLabel: product.variants[0]?.label,
                            variantHex: product.variants[0]?.hex,
                            image: product.images[0] ?? "/images/part-brakes.jpg",
                            sku: product.sku,
                          },
                          1
                        )
                      }
                      className="inline-flex h-7 items-center gap-1 rounded-btn border border-brand bg-brand-soft px-2 text-[11px] font-semibold text-brand hover:bg-brand hover:text-on-brand disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <FiShoppingCart aria-hidden="true" className="h-3 w-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border bg-surface p-3.5 rounded-b-panel">
          <ButtonLink href="/wishlist" variant="primary" size="md" pill fullWidth onClick={onClose}>
            <span>View Full Wishlist{wishlist.length > 4 ? ` (${wishlist.length})` : ""}</span>
            <FiArrowRight aria-hidden="true" className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </>
  );
}

export function CartPopup({ onClose }: { onClose: () => void }) {
  const { cart, cartCount, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();
  const amountLeft = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-surface-dark/25 sm:hidden"
      />
      <div
        role="dialog"
        aria-label="Shopping cart preview"
        className="fixed inset-x-3 top-[4.5rem] z-50 flex max-h-[calc(100dvh-6rem)] flex-col rounded-panel border border-border bg-bg shadow-menu sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+0.75rem)] sm:max-h-none sm:w-[25rem]"
      >
        {/* Desktop pointer caret */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -top-1.5 right-6 h-3 w-3 rotate-45 border-l border-t border-border bg-bg"
        />

        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-border px-4 py-3.5 rounded-t-panel bg-bg">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border bg-surface text-brand">
              <FiShoppingBag aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-ink leading-tight">Shopping Cart</p>
                <Badge tone="brand">{cartCount}</Badge>
              </div>
              <p className="text-[11px] text-ink-muted leading-tight mt-0.5">
                {cartCount === 1 ? "1 item ready" : `${cartCount} items ready`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart popup"
            className="inline-flex h-8 w-8 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
          >
            <FiX aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cart.length > 0 ? (
          <div className="border-b border-border bg-surface px-4 py-2.5">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
              {amountLeft === 0 ? (
                <span className="font-semibold text-success">
                  Free standard shipping unlocked
                </span>
              ) : (
                <span className="text-ink-secondary">
                  Add <strong className="text-ink">{formatCurrency(amountLeft)}</strong> for free shipping
                </span>
              )}
              <span className="font-semibold text-ink-muted shrink-0">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}

        {/* Items */}
        <div className="custom-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 py-2 sm:max-h-72">
          {cart.length === 0 ? (
            <div className="py-9 text-center space-y-2.5">
              <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink-muted">
                <FiShoppingBag aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold text-ink">Your cart is empty</p>
              <p className="mx-auto max-w-[15rem] text-xs text-ink-muted leading-relaxed">
                Explore brakes, lighting, filters, suspension, and synthetic fluids.
              </p>
              <div className="pt-1">
                <ButtonLink href="/shop" variant="primary" size="sm" pill onClick={onClose}>
                  Shop Parts
                </ButtonLink>
              </div>
            </div>
          ) : (
            <ul className="space-y-2.5 py-2">
              {cart.slice(0, 5).map((item) => (
                <li
                  key={`${item.productId}-${item.variantLabel ?? "default"}`}
                  className="flex items-start gap-3 rounded-card border border-border bg-bg p-2.5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={onClose}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-btn border border-border bg-surface"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={onClose}
                          className="block truncate text-xs font-bold text-ink hover:text-brand"
                        >
                          {item.name}
                        </Link>
                        {item.variantLabel ? (
                          <p className="text-[11px] text-ink-muted truncate">
                            {item.variantLabel}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.productId, item.variantLabel)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-brand transition-colors cursor-pointer shrink-0"
                      >
                        <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        onChange={(next) =>
                          updateCartQuantity(item.productId, item.variantLabel, next)
                        }
                      />
                      <div className="text-right leading-tight">
                        <p className="text-xs font-extrabold text-ink">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                        {item.quantity > 1 ? (
                          <p className="text-[10px] text-ink-muted">
                            {formatCurrency(item.price)} each
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
              {cart.length > 5 ? (
                <li className="py-1 text-center text-[11px] font-medium text-ink-muted">
                  + {cart.length - 5} more item{cart.length - 5 === 1 ? "" : "s"} in cart
                </li>
              ) : null}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 ? (
          <div className="space-y-3 border-t border-border bg-surface p-4 rounded-b-panel">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-medium text-ink-secondary">Subtotal</p>
                <p className="text-[10px] text-ink-muted">VAT included · Promo at cart</p>
              </div>
              <span className="text-lg font-extrabold text-ink">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <ButtonLink href="/cart" variant="outline" size="md" pill onClick={onClose}>
                View Cart
              </ButtonLink>
              <ButtonLink href="/checkout" variant="primary" size="md" pill onClick={onClose}>
                Checkout
              </ButtonLink>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
