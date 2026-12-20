"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiHeart, FiShoppingCart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import type { Product } from "@/types";
import { formatCurrency, cn } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Rating";
import { Tooltip } from "@/components/ui/Tooltip";
import { useStore } from "@/components/providers/StoreProvider";

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
  compact?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  showAddToCart = true,
  compact = false,
  className,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const saved = isInWishlist(product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultVariant = product.variants[0];
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        variantLabel: defaultVariant?.label,
        variantHex: defaultVariant?.hex,
        image: product.images[0],
        sku: product.sku,
      },
      1
    );
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-card border border-border bg-bg transition-colors duration-150 hover:border-border-strong",
        className
      )}
    >
      {/* Top Image + Action Row */}
      <div className="relative aspect-[4/3] w-full rounded-t-card bg-surface">
        <Link
          href={`/products/${product.slug}`}
          className="relative block h-full w-full overflow-hidden rounded-t-card"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px"
            className="object-cover object-center"
          />
        </Link>

        {product.badge && !compact ? (
          <div className="pointer-events-none absolute left-2.5 top-2.5">
            <Badge tone={product.badge === "Sale" || product.badge === "Bestseller" ? "brand" : "neutral"}>
              {product.badge}
            </Badge>
          </div>
        ) : null}

        <div className="absolute right-2.5 top-2.5 z-10">
          <Tooltip
            label={saved ? "Remove from wishlist" : "Add to wishlist"}
            side="bottom"
            align="end"
          >
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-bg/95 text-ink hover:border-border-strong transition-colors cursor-pointer"
            >
              {saved ? (
                <FaHeart aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
              ) : (
                <FiHeart aria-hidden="true" className="h-3.5 w-3.5 text-ink-secondary" />
              )}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Body */}
      <div className={cn("flex flex-1 flex-col", compact ? "p-3" : "p-3 sm:p-4")}>
        <Link
          href={`/products/${product.slug}`}
          className={cn(
            "font-semibold text-ink hover:text-brand transition-colors line-clamp-2",
            compact ? "text-xs leading-snug" : "text-sm leading-snug"
          )}
        >
          {product.name}
        </Link>

        {!compact ? (
          <div className="mt-1.5">
            <Rating value={product.rating} count={product.reviewCount} compact />
          </div>
        ) : null}

        <div className={cn("mt-auto flex items-baseline gap-2", compact ? "pt-2" : "pt-3")}>
          <span className={cn("font-bold text-brand", compact ? "text-sm" : "text-base")}>
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price ? (
            <span className="text-xs text-ink-muted line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          ) : null}
        </div>

        {showAddToCart && !compact ? (
          <Button
            variant="primary"
            size="sm"
            pill
            fullWidth
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="mt-3"
          >
            <FiShoppingCart aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{product.stock === 0 ? "Out of Stock" : "Add to Cart"}</span>
          </Button>
        ) : null}
      </div>
    </article>
  );
}
