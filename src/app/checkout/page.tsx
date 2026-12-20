import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Skeleton } from "@/components/ui/Skeleton";
import { CheckoutView } from "@/components/cart/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your shipping address, delivery option, and order placement.",
};

export default function CheckoutPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="border-b border-border pb-4">
        <h1 className="page-title font-extrabold text-ink">Checkout</h1>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CheckoutView />
      </Suspense>
    </div>
  );
}
