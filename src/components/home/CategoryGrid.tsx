import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";
import type { Category } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const featured = categories.filter((c) => c.featured).slice(0, 6);
  const display = featured.length > 0 ? featured : categories.slice(0, 6);

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Shop by Category"
        actionLabel="View All Categories"
        actionHref="/categories"
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {display.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-150 hover:border-border-strong"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-surface">
              <Image
                src={category.image}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border bg-bg px-3.5 py-2.5">
              <span className="text-sm font-semibold text-ink truncate group-hover:text-brand transition-colors">
                {category.name}
              </span>
              <FiArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-brand transition-colors"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
