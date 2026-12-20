"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import type { ValidatedCart } from "@/types";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";
import { formatCurrency } from "@/lib/format";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useStore } from "@/components/providers/StoreProvider";

export function CartView() {
  const { cart, updateCartQuantity, removeFromCart, notify } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [summary, setSummary] = useState<ValidatedCart | null>(null);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;
    const run = async () => {
      setValidating(true);
      try {
        const res = await fetch("/api/cart/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              variantLabel: i.variantLabel,
              variantHex: i.variantHex,
            })),
            promoCode: appliedCode || undefined,
            shippingMethod: "standard",
          }),
        });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as ValidatedCart;
          setSummary(data);
        }
      } catch {
        // leave summary unchanged
      } finally {
        if (!cancelled) setValidating(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [cart, appliedCode]);

  if (cart.length === 0) {
    return (
      <EmptyState
        icon={<FiShoppingCart className="h-6 w-6" />}
        title="Your cart is empty"
        description="Explore brakes, lighting, filters, suspension kits, and service oils to start your order."
        actionLabel="Browse Parts"
        actionHref="/shop"
      />
    );
  }

  const subtotal = summary?.subtotal ?? cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const discount = summary?.discount ?? 0;
  const shipping = summary?.shipping ?? (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 6.99);
  const total = summary?.total ?? Math.max(0, subtotal - discount) + shipping;
  const amountLeft = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
  const progress = Math.min(100, ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    setAppliedCode(cleaned);
    if (cleaned) {
      notify(`Checking promo code ${cleaned}...`, "info");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Items List */}
      <div className="lg:col-span-8 space-y-4">
        {/* Free Shipping Bar */}
        <Card surface="surface" padding="sm">
          <div className="flex items-center justify-between text-xs font-medium text-ink mb-2">
            {amountLeft === 0 ? (
              <span className="text-success font-semibold">
                Your order qualifies for free standard shipping.
              </span>
            ) : (
              <span>
                Add <strong>{formatCurrency(amountLeft)}</strong> more to unlock free standard shipping.
              </span>
            )}
            <span className="text-ink-muted">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </Card>

        <div className="divide-y divide-border rounded-card border border-border bg-bg overflow-hidden">
          {cart.map((item) => (
            <div
              key={`${item.productId}-${item.variantLabel ?? "default"}`}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-28 shrink-0 overflow-hidden rounded-btn border border-border bg-surface"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0 space-y-1">
                <Link
                  href={`/products/${item.slug}`}
                  className="text-sm font-bold text-ink hover:text-brand line-clamp-1"
                >
                  {item.name}
                </Link>
                {item.variantLabel ? (
                  <p className="text-xs text-ink-muted">Option: {item.variantLabel}</p>
                ) : null}
                <p className="text-xs text-ink-muted font-mono">SKU: {item.sku}</p>
                <p className="text-sm font-semibold text-brand sm:hidden">
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <QuantityStepper
                  size="sm"
                  value={item.quantity}
                  onChange={(next) =>
                    updateCartQuantity(item.productId, item.variantLabel, next)
                  }
                />
                <span className="hidden sm:inline-block min-w-20 text-right text-sm font-bold text-ink">
                  {formatCurrency(item.price * item.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId, item.variantLabel)}
                  aria-label={`Remove ${item.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-btn text-ink-muted hover:bg-surface hover:text-brand cursor-pointer"
                >
                  <FiTrash2 aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-4">
        <Card padding="lg" className="sticky top-24 space-y-5">
          <h2 className="text-lg font-bold text-ink">Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="space-y-2">
            <label htmlFor="promo-code" className="block text-xs font-semibold text-ink">
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                id="promo-code"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="e.g. DRIVE10"
                className="h-10 flex-1 rounded-input border border-border-strong bg-bg px-3 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
              <Button type="submit" variant="secondary" size="md" className="h-10 px-4">
                Apply
              </Button>
            </div>
            {summary?.promoError ? (
              <p className="text-xs text-brand">{summary.promoError}</p>
            ) : null}
            {summary?.appliedPromo ? (
              <div className="flex items-center justify-between text-xs text-success">
                <span>Applied: {summary.appliedPromo.code}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCode("");
                    setPromoInput("");
                  }}
                  className="underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : null}
            <p className="text-[11px] text-ink-muted">
              Available codes: DRIVE10, AUTO50, BRAKES15
            </p>
          </form>

          <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <dt>Subtotal</dt>
              <dd className="font-medium text-ink">{formatCurrency(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-success">
                <dt>Promo Discount</dt>
                <dd className="font-medium">-{formatCurrency(discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-secondary">
              <dt>Standard Shipping</dt>
              <dd className="font-medium text-ink">
                {shipping === 0 ? "Free" : formatCurrency(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-ink">
              <dt>Total (VAT incl.)</dt>
              <dd className="text-brand">{validating ? "..." : formatCurrency(total)}</dd>
            </div>
          </dl>

          <ButtonLink
            href={appliedCode ? `/checkout?promo=${encodeURIComponent(appliedCode)}` : "/checkout"}
            fullWidth
            size="lg"
            pill
          >
            <span>Proceed to Checkout</span>
            <FiArrowRight aria-hidden="true" className="h-4 w-4" />
          </ButtonLink>

          <Link
            href="/shop"
            className="block text-center text-xs font-semibold text-ink-secondary hover:text-ink"
          >
            Continue Shopping
          </Link>
        </Card>
      </aside>
    </div>
  );
}
