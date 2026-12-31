import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft, FiLock } from "react-icons/fi";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Skeleton } from "@/components/ui/Skeleton";
import { CheckoutView } from "@/components/cart/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your shipping address, delivery option, and order placement.",
};

export default function CheckoutPage() {
  return (
    <div className="site-container pb-14 space-y-6">
      <Breadcrumb items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title font-extrabold text-ink">Checkout</h1>
            <span className="inline-flex items-center gap-1.5 rounded-badge border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
              <FiLock aria-hidden="true" className="h-3 w-3 text-success" />
              <span>Secure Checkout</span>
            </span>
          </div>
          <p className="text-sm text-ink-secondary">
            Complete your shipping contact, delivery option, and payment verification in three quick steps.
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
        >
          <FiArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Back to Cart</span>
        </Link>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CheckoutView />
      </Suspense>
    </div>
  );
}
