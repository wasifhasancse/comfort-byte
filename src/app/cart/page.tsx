import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected automotive parts and apply promo codes.",
};

export default function CartPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Cart" }]} />
      <div className="border-b border-border pb-4">
        <h1 className="page-title font-extrabold text-ink">Shopping Cart</h1>
      </div>
      <CartView />
    </div>
  );
}
