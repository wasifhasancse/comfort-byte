"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { FiCheckCircle, FiLock, FiMessageSquare, FiShoppingBag } from "react-icons/fi";
import type { Product, Review } from "@/types";
import { cn, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Rating } from "@/components/ui/Rating";
import { RatingPicker } from "@/components/ui/RatingPicker";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

type TabId = "description" | "specifications" | "reviews" | "shipping";

interface ReviewEligibility {
  authenticated: boolean;
  hasPurchased: boolean;
  hasReviewed: boolean;
  canReview: boolean;
}

interface ProductTabsProps {
  product: Product;
  initialReviews: Review[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProductTabs({ product, initialReviews }: ProductTabsProps) {
  const { user, authLoading, notify } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>("description");
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadEligibility = async () => {
      setCheckingEligibility(true);
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(product.slug)}/reviews`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          reviews?: Review[];
          eligibility?: ReviewEligibility;
        };
        if (!cancelled) {
          if (Array.isArray(data.reviews)) setReviews(data.reviews);
          if (data.eligibility) setEligibility(data.eligibility);
        }
      } catch {
        // keep initial public reviews visible
      } finally {
        if (!cancelled) setCheckingEligibility(false);
      }
    };
    void loadEligibility();
    return () => {
      cancelled = true;
    };
  }, [product.slug, user?.id]);

  const ratingStats = useMemo(() => {
    const count = reviews.length;
    const avg =
      count > 0
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / count
        : product.rating;
    const buckets = [5, 4, 3, 2, 1].map((star) => {
      const n = reviews.filter((r) => Math.round(r.rating) === star).length;
      return { star, count: n, pct: count > 0 ? Math.round((n / count) * 100) : 0 };
    });
    return {
      avg: Number(avg.toFixed(1)),
      writtenCount: count,
      displayCount: Math.max(product.reviewCount, count),
      buckets,
    };
  }, [reviews, product.rating, product.reviewCount]);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications" },
    { id: "reviews", label: `Reviews (${ratingStats.displayCount.toLocaleString("en-GB")})` },
    { id: "shipping", label: "Shipping & Returns" },
  ];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(product.slug)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating,
            title,
            comment,
          }),
        }
      );
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        setError(data.error ?? "Unable to submit review.");
      } else {
        setReviews((prev) => [data.review!, ...prev]);
        setEligibility({
          authenticated: true,
          hasPurchased: true,
          hasReviewed: true,
          canReview: false,
        });
        setRating(5);
        setTitle("");
        setComment("");
        notify("Review published.");
      }
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-panel border border-border bg-bg overflow-hidden">
      {/* Tab Headers */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-border px-2 sm:px-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "shrink-0 border-b-2 px-4 py-4 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap",
              activeTab === tab.id
                ? "border-brand text-brand"
                : "border-transparent text-ink-secondary hover:text-ink"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {activeTab === "description" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-7 space-y-4">
              <h3 className="text-lg font-bold text-ink">{product.name}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {product.description}
              </p>
              <ul className="space-y-2.5">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                    <FiCheckCircle aria-hidden="true" className="h-4.5 w-4.5 text-brand shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-border bg-surface md:col-span-5">
              <Image
                src={product.featureImage}
                alt={`${product.name} installed view`}
                fill
                sizes="(max-width: 768px) 100vw, 380px"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        {activeTab === "specifications" ? (
          <div className="space-y-5">
            <div className="overflow-hidden rounded-card border border-border">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-border">
                  <tr className="bg-surface/60">
                    <th className="w-44 px-4 py-3 font-semibold text-ink">Brand</th>
                    <td className="px-4 py-3 text-ink-secondary">{product.brandName}</td>
                  </tr>
                  <tr>
                    <th className="px-4 py-3 font-semibold text-ink">OEM Number</th>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                      {product.oemNumber}
                    </td>
                  </tr>
                  <tr className="bg-surface/60">
                    <th className="px-4 py-3 font-semibold text-ink">SKU</th>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                      {product.sku}
                    </td>
                  </tr>
                  {product.specs.map((spec, idx) => (
                    <tr key={spec.label} className={idx % 2 === 1 ? "bg-surface/60" : ""}>
                      <th className="px-4 py-3 font-semibold text-ink">{spec.label}</th>
                      <td className="px-4 py-3 text-ink-secondary">{spec.value}</td>
                    </tr>
                  ))}
                  <tr>
                    <th className="px-4 py-3 font-semibold text-ink">Weight</th>
                    <td className="px-4 py-3 text-ink-secondary">{product.weightKg} kg</td>
                  </tr>
                  <tr className="bg-surface/60">
                    <th className="px-4 py-3 font-semibold text-ink">Warranty</th>
                    <td className="px-4 py-3 text-ink-secondary">{product.warranty}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="text-sm font-bold text-ink mb-2.5">Compatible Vehicles</h4>
              <div className="flex flex-wrap gap-2">
                {product.fitment.map((fit) => (
                  <span
                    key={`${fit.make}-${fit.model}`}
                    className="rounded-btn border border-border bg-surface px-3 py-1.5 text-xs text-ink-secondary"
                  >
                    <strong className="text-ink">{fit.make}</strong> {fit.model} ({fit.years[0]}–{fit.years[fit.years.length - 1]})
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <div className="space-y-8">
            {/* Public Rating Summary */}
            <div className="grid gap-6 rounded-card border border-border bg-surface p-5 md:grid-cols-12 md:items-center">
              <div className="space-y-2 md:col-span-4 md:border-r md:border-border md:pr-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Customer Rating
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold tracking-tight text-ink">
                    {ratingStats.avg.toFixed(1)}
                  </span>
                  <span className="text-sm text-ink-muted">/ 5.0</span>
                </div>
                <Rating value={ratingStats.avg} />
                <p className="text-xs text-ink-secondary">
                  {ratingStats.writtenCount} written{" "}
                  {ratingStats.writtenCount === 1 ? "review" : "reviews"} shown below
                </p>
              </div>
              <div className="space-y-2 md:col-span-8">
                {ratingStats.buckets.map((bucket) => (
                  <div key={bucket.star} className="flex items-center gap-3 text-xs">
                    <span className="w-12 shrink-0 font-semibold text-ink">
                      {bucket.star} star{bucket.star > 1 ? "s" : ""}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-rating transition-all"
                        style={{ width: `${bucket.pct}%` }}
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right font-mono text-ink-muted">
                      {bucket.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Write a Review — strictly gated to signed-in verified buyers */}
            {authLoading || (user && checkingEligibility && !eligibility) ? (
              <Skeleton className="h-28 w-full" />
            ) : !user ? (
              <div className="flex flex-col gap-4 rounded-card border border-border bg-bg p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink-muted">
                    <FiLock aria-hidden="true" className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-ink">
                      Sign in required to write a review
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Everyone can read customer reviews. Only signed-in buyers who purchased this
                      product can submit a rating and comment.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <ButtonLink href="/auth/login" size="sm" pill>
                    Sign In
                  </ButtonLink>
                  <ButtonLink href="/auth/register" variant="outline" size="sm" pill>
                    Create Account
                  </ButtonLink>
                </div>
              </div>
            ) : eligibility?.hasReviewed ? (
              <div className="flex flex-col gap-3 rounded-card border border-border bg-success-soft/50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <FiCheckCircle aria-hidden="true" className="h-5 w-5 text-success shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-bold text-ink">
                      You have already reviewed this product
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Thank you for sharing feedback from your verified purchase. You can manage
                      your submitted reviews in your account.
                    </p>
                  </div>
                </div>
                <ButtonLink href="/account/reviews" variant="outline" size="sm" pill className="shrink-0">
                  Manage My Reviews
                </ButtonLink>
              </div>
            ) : !eligibility?.hasPurchased ? (
              <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg text-ink-muted">
                    <FiShoppingBag aria-hidden="true" className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-ink">Verified buyers only</h4>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Only customers with a completed order containing this part can post a review.
                      Your past purchases awaiting feedback appear under My Reviews.
                    </p>
                  </div>
                </div>
                <ButtonLink href="/account/reviews" variant="outline" size="sm" pill className="shrink-0">
                  My Orders &amp; Reviews
                </ButtonLink>
              </div>
            ) : (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-card border border-border bg-bg p-5 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h4 className="text-base font-bold text-ink">Write a Verified Review</h4>
                    <p className="text-xs text-ink-muted">
                      Your review will be published with a Verified Buyer badge.
                    </p>
                  </div>
                  <Badge tone="success">Verified Buyer</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
                  <Input
                    label="Posting As (From Your Profile)"
                    value={user.name}
                    disabled
                    readOnly
                    hint="Author name is locked to your account profile."
                  />
                  <RatingPicker value={rating} onChange={setRating} label="Overall Rating" />
                </div>

                <Input
                  label="Review Title"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Clean bolt-on fit and dependable performance"
                />

                <div className="space-y-1">
                  <Textarea
                    label="Your Comment &amp; Fitment Notes"
                    required
                    maxLength={1200}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share installation notes, fitment accuracy, build quality, and driving feel..."
                  />
                  <p className="text-right text-[11px] text-ink-muted">
                    {comment.length} / 1200 characters
                  </p>
                </div>

                {error ? (
                  <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                    {error}
                  </div>
                ) : null}

                <div className="flex justify-end">
                  <Button type="submit" pill disabled={submitting}>
                    {submitting ? "Publishing..." : "Publish Review"}
                  </Button>
                </div>
              </form>
            )}

            {/* Public Reviews List — visible to everyone */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-ink">
                All Customer Reviews ({reviews.length})
              </h4>
              {reviews.length === 0 ? (
                <EmptyState
                  compact
                  icon={<FiMessageSquare className="h-5 w-5" />}
                  title="No written reviews yet"
                  description="Verified buyers who purchase this part will be able to leave the first review."
                />
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-card border border-border bg-bg p-4 sm:p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-xs font-bold text-ink"
                        >
                          {getInitials(rev.author)}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-ink">{rev.author}</span>
                          {rev.verified ? <Badge tone="success">Verified Buyer</Badge> : null}
                        </div>
                      </div>
                      <span className="text-xs text-ink-muted">
                        {formatDate(rev.createdAt)}
                        {rev.updatedAt ? " (Edited)" : ""}
                      </span>
                    </div>
                    <Rating value={rev.rating} />
                    <p className="text-sm font-semibold text-ink">{rev.title}</p>
                    <p className="text-sm text-ink-secondary leading-relaxed">{rev.comment}</p>
                    {rev.replies && rev.replies.length > 0 ? (
                      <div className="mt-3 space-y-2 border-l-2 border-border pl-4 pt-1">
                        {rev.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-card border border-border bg-surface/70 p-3 space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-ink">{reply.author}</span>
                                <Badge tone={reply.role === "admin" ? "brand" : "neutral"}>
                                  {reply.role === "admin" ? "Store Admin" : "Author"}
                                </Badge>
                              </div>
                              <span className="text-[11px] text-ink-muted">
                                {formatDate(reply.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-ink-secondary leading-relaxed">
                              {reply.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {activeTab === "shipping" ? (
          <div className="grid gap-4 sm:grid-cols-2 text-sm text-ink-secondary">
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">Standard Delivery (2–4 Days)</h4>
              <p>Free on orders over £50. Orders below £50 ship for £6.99 nationwide with full parcel tracking.</p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">Express Delivery (1–2 Days)</h4>
              <p>Available at checkout for £14.99. Orders placed before 14:00 GMT dispatch the same business day.</p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">30-Day Hassle-Free Returns</h4>
              <p>Return unused items in original packaging within 30 days for a refund or direct exchange.</p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">Warranty Coverage</h4>
              <p>Protected under {product.warranty}. Contact our support team with your order number for claims.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
