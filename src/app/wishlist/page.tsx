import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { WishlistView } from "@/components/cart/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "View and manage your saved auto parts.",
};

export default function WishlistPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Wishlist" }]} />
      <div className="border-b border-border pb-4">
        <h1 className="page-title font-extrabold text-ink">Saved Wishlist</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Parts you saved while browsing AI Automotive.
        </p>
      </div>
      <WishlistView />
    </div>
  );
}
