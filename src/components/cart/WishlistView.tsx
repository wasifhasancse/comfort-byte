"use client";

import React from "react";
import { FiHeart } from "react-icons/fi";
import { PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStore } from "@/components/providers/StoreProvider";

export function WishlistView() {
  const { wishlist } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  if (savedProducts.length === 0) {
    return (
      <EmptyState
        icon={<FiHeart className="h-6 w-6" />}
        title="Your wishlist is empty"
        description="Tap the heart icon on any auto part to save it for comparison or quicker ordering later."
        actionLabel="Explore Catalog"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {savedProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
