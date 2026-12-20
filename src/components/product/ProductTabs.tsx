"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FiCheckCircle, FiMessageSquare } from "react-icons/fi";
import type { Product, Review } from "@/types";
import { cn, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Rating } from "@/components/ui/Rating";
import { Select } from "@/components/ui/Select";
import { useStore } from "@/components/providers/StoreProvider";

type TabId = "description" | "specifications" | "reviews" | "shipping";

interface ProductTabsProps {
  product: Product;
  initialReviews: Review[];
}

export function ProductTabs({ product, initialReviews }: ProductTabsProps) {
  const { notify } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>("description");
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState("5");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications" },
    { id: "reviews", label: `Reviews (${Math.max(product.reviewCount, reviews.length).toLocaleString("en-US")})` },
    { id: "shipping", label: "Shipping & Returns" },
  ];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author,
          rating: Number(rating),
          title,
          comment,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        setError(data.error ?? "Unable to submit review.");
      } else {
        setReviews((prev) => [data.review!, ...prev]);
        setAuthor("");
        setRating("5");
        setTitle("");
        setComment("");
        notify("Review submitted.");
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
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <EmptyState
                  compact
                  icon={<FiMessageSquare className="h-5 w-5" />}
                  title="No written reviews yet"
                  description="Installed this part already? Share fitment notes and feedback using the form below."
                />
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-card border border-border bg-surface p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-ink">{rev.author}</span>
                        {rev.verified ? <Badge tone="success">Verified Buyer</Badge> : null}
                      </div>
                      <span className="text-xs text-ink-muted">{formatDate(rev.createdAt)}</span>
                    </div>
                    <Rating value={rev.rating} />
                    <p className="text-sm font-semibold text-ink">{rev.title}</p>
                    <p className="text-sm text-ink-secondary leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Submit Review */}
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-card border border-border bg-bg p-5 space-y-4"
            >
              <h4 className="text-base font-bold text-ink">Write a Review</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Marco R."
                />
                <Select
                  label="Rating"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Average</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </Select>
              </div>
              <Input
                label="Review Title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Clean fit and solid build"
              />
              <Textarea
                label="Your Feedback"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share installation notes, fitment accuracy, and driving feel..."
              />
              {error ? <p className="text-xs font-medium text-brand">{error}</p> : null}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        ) : null}

        {activeTab === "shipping" ? (
          <div className="grid gap-4 sm:grid-cols-2 text-sm text-ink-secondary">
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">Standard Delivery (2–4 Days)</h4>
              <p>Free on orders over €50. Orders below €50 ship for €6.99 nationwide with full parcel tracking.</p>
            </div>
            <div className="rounded-card border border-border bg-surface p-4 space-y-1.5">
              <h4 className="font-bold text-ink">Express Delivery (1–2 Days)</h4>
              <p>Available at checkout for €14.99. Orders placed before 14:00 CET dispatch the same business day.</p>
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
