import React from "react";
import Link from "next/link";
import type { Review } from "@/types";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Rating";
import { SectionHeading } from "@/components/ui/SectionHeading";

const BREAKDOWN = [
  { stars: "5 stars", percent: 84 },
  { stars: "4 stars", percent: 12 },
  { stars: "3 stars", percent: 3 },
  { stars: "2 stars", percent: 1 },
  { stars: "1 star", percent: 0 },
];

export function CustomerReviewsStrip({ reviews }: { reviews: Review[] }) {
  const display = reviews.slice(0, 3);
  if (display.length === 0) return null;

  return (
    <section className="site-container section-spacing">
      <SectionHeading
        title="Verified Driver Reviews"
        actionLabel="Browse Parts"
        actionHref="/shop"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Summary Card */}
        <div className="flex flex-col justify-between rounded-panel border border-border bg-surface p-6 lg:col-span-4 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Store Rating
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-ink">4.8</span>
              <span className="text-sm text-ink-muted">out of 5.0</span>
            </div>
            <div className="mt-2">
              <Rating value={4.8} count={2184} />
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            {BREAKDOWN.map((row) => (
              <div key={row.stars} className="flex items-center gap-3 text-xs">
                <span className="w-12 shrink-0 text-ink-secondary">{row.stars}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-rating"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-8 text-right font-medium text-ink-muted">
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:col-span-8">
          {display.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-panel border border-border bg-bg p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Rating value={review.rating} />
                  {review.verified ? <Badge tone="success">Verified</Badge> : null}
                </div>
                <h3 className="text-sm font-bold text-ink leading-snug">
                  {review.title}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed line-clamp-4">
                  {review.comment}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-[11px]">
                <div>
                  <p className="font-semibold text-ink">{review.author}</p>
                  <p className="text-ink-muted">{formatDate(review.createdAt)}</p>
                </div>
                <Link
                  href={`/products/${review.productSlug}`}
                  className="font-semibold text-brand hover:underline shrink-0"
                >
                  View Part
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
