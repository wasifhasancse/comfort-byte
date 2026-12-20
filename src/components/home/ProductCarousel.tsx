"use client";

import React, { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface ProductCarouselProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  products: Product[];
  showAddToCart?: boolean;
}

export function ProductCarousel({
  title,
  actionLabel = "View All Products",
  actionHref = "/shop",
  products,
  showAddToCart = true,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 300, behavior: "smooth" });
  };

  return (
    <section className="site-container section-spacing">
      <SectionHeading title={title} actionLabel={actionLabel} actionHref={actionHref} />

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label={`Scroll ${title} left`}
          className="hidden md:inline-flex absolute -left-4 top-1/2 z-10 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg text-ink hover:border-ink transition-colors cursor-pointer"
        >
          <FiChevronLeft aria-hidden="true" className="h-4.5 w-4.5" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[74vw] sm:w-[44%] md:w-[31%] lg:w-[calc(20%-0.8rem)] shrink-0 snap-start"
            >
              <ProductCard product={product} showAddToCart={showAddToCart} />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label={`Scroll ${title} right`}
          className="hidden md:inline-flex absolute -right-4 top-1/2 z-10 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-bg text-ink hover:border-ink transition-colors cursor-pointer"
        >
          <FiChevronRight aria-hidden="true" className="h-4.5 w-4.5" />
        </button>
      </div>
    </section>
  );
}
