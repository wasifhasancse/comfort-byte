"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiHeadphones, FiHeart, FiShield, FiShoppingCart, FiTruck } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import type { Product, Review } from "@/types";
import { cn, formatCurrency, getDiscountPercent } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Rating } from "@/components/ui/Rating";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductTabs } from "@/components/product/ProductTabs";
import { useStore } from "@/components/providers/StoreProvider";

interface ProductDetailViewProps {
  product: Product;
  related: Product[];
  reviews: Review[];
}

export function ProductDetailView({
  product,
  related,
  reviews,
}: ProductDetailViewProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const unitPrice = Math.max(
    0,
    Number((product.price + (activeVariant?.priceDelta ?? 0)).toFixed(2))
  );
  const originalAdjusted = product.originalPrice
    ? Number((product.originalPrice + (activeVariant?.priceDelta ?? 0)).toFixed(2))
    : undefined;
  const discountPercent = getDiscountPercent(unitPrice, originalAdjusted);
  const saved = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: unitPrice,
        variantLabel: activeVariant?.label,
        variantHex: activeVariant?.hex,
        image: product.images[0],
        sku: product.sku,
      },
      quantity
    );
  };

  return (
    <div className="site-container pb-10">
      <Breadcrumb
        items={[
          { label: "Shop", href: "/shop" },
          { label: product.categoryName, href: `/categories/${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      {/* Main 2-column product section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {product.stock > 10 ? (
                <Badge tone="success">In Stock</Badge>
              ) : product.stock > 0 ? (
                <Badge tone="warning">Low Stock ({product.stock} left)</Badge>
              ) : (
                <Badge tone="brand">Out of Stock</Badge>
              )}
              <span className="text-xs text-ink-muted">
                OEM: <strong className="font-mono text-ink">{product.oemNumber}</strong>
              </span>
            </div>

            <h1 className="page-title font-extrabold text-ink">{product.name}</h1>
            <p className="text-base text-ink-secondary">{product.tagline}</p>
            <Rating value={product.rating} count={product.reviewCount} />
          </div>

          {/* Pricing */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-extrabold text-brand">
              {formatCurrency(unitPrice)}
            </span>
            {originalAdjusted && originalAdjusted > unitPrice ? (
              <span className="text-lg text-ink-muted line-through">
                {formatCurrency(originalAdjusted)}
              </span>
            ) : null}
            {discountPercent ? (
              <Badge tone="brand">{discountPercent}% OFF</Badge>
            ) : null}
          </div>

          <p className="text-sm text-ink-secondary leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 0 ? (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-ink">
                Option:{" "}
                <span className="font-normal text-ink-secondary">
                  {activeVariant?.label}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.id}
                    type="button"
                    aria-label={`Select ${variant.label}`}
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-full border-2 p-0.5 transition-colors cursor-pointer",
                      idx === selectedVariantIdx ? "border-brand" : "border-border hover:border-border-strong"
                    )}
                  >
                    <span
                      className="h-full w-full rounded-full border border-border/60"
                      style={{ backgroundColor: variant.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Quantity */}
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs font-semibold text-ink">Quantity:</span>
            <QuantityStepper
              value={quantity}
              min={1}
              max={Math.max(1, product.stock)}
              onChange={setQuantity}
            />
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <Button
              size="lg"
              pill
              disabled={product.stock === 0}
              onClick={handleAddToCart}
            >
              <FiShoppingCart aria-hidden="true" className="h-4.5 w-4.5" />
              <span>{product.stock === 0 ? "Out of Stock" : "Add to Cart"}</span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              pill
              onClick={() => toggleWishlist(product.id)}
            >
              {saved ? (
                <FaHeart aria-hidden="true" className="h-4 w-4 text-brand" />
              ) : (
                <FiHeart aria-hidden="true" className="h-4 w-4" />
              )}
              <span>{saved ? "Saved in Wishlist" : "Add to Wishlist"}</span>
            </Button>
          </div>

          {/* 3-Column Guarantee Strip */}
          <div className="grid grid-cols-1 divide-y divide-border rounded-card border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-center gap-2.5 px-4 py-3">
              <FiShield aria-hidden="true" className="h-5 w-5 text-ink shrink-0" />
              <span className="text-xs font-medium text-ink leading-tight">
                {product.warranty}
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <FiTruck aria-hidden="true" className="h-5 w-5 text-ink shrink-0" />
              <span className="text-xs font-medium text-ink leading-tight">
                Free Delivery Over €50
              </span>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <FiHeadphones aria-hidden="true" className="h-5 w-5 text-ink shrink-0" />
              <span className="text-xs font-medium text-ink leading-tight">
                24/7 Expert Support
              </span>
            </div>
          </div>

          <p className="text-xs text-ink-muted">
            Brand:{" "}
            <Link
              href={`/brands/${product.brandSlug}`}
              className="font-semibold text-ink hover:text-brand underline-offset-2 hover:underline"
            >
              {product.brandName}
            </Link>{" "}
            · SKU: <span className="font-mono">{product.sku}</span>
          </p>
        </div>
      </div>

      {/* Lower Tabs + Related Products */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ProductTabs product={product} initialReviews={reviews} />
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-panel border border-border bg-bg p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">Related Products</h2>
              <Link
                href={`/categories/${product.categorySlug}`}
                className="text-xs font-semibold text-brand hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  compact
                  showAddToCart={false}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
