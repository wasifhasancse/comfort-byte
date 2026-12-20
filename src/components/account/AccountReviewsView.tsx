"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiCheckCircle, FiMessageSquare, FiStar, FiTrash2, FiUser } from "react-icons/fi";
import { FaStar } from "react-icons/fa";
import type { OrderStatus, Review } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Rating } from "@/components/ui/Rating";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

interface SubmittedReview extends Review {
  productName: string;
  productImage: string;
  canDelete: boolean;
}

interface PendingReviewItem {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  variantLabel?: string;
  price: number;
  orderNumber: string;
  orderDate: string;
  orderStatus: OrderStatus;
}

export function AccountReviewsView() {
  const { user, authLoading, notify } = useStore();
  const [tab, setTab] = useState<"pending" | "submitted">("pending");
  const [submitted, setSubmitted] = useState<SubmittedReview[]>([]);
  const [pending, setPending] = useState<PendingReviewItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [activeItem, setActiveItem] = useState<PendingReviewItem | null>(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/account/reviews", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          submitted: SubmittedReview[];
          pending: PendingReviewItem[];
        };
        setSubmitted(data.submitted ?? []);
        setPending(data.pending ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [user, load]);

  if (authLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72 rounded-full" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={<FiUser className="h-6 w-6" />}
        title="Sign in to view your reviews"
        description="See every product waiting for your review and manage feedback you have already submitted."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/auth/login" pill>Sign In</ButtonLink>
          <ButtonLink href="/auth/register" variant="outline" pill>
            Create Account
          </ButtonLink>
        </div>
      </EmptyState>
    );
  }

  const openModal = (item: PendingReviewItem) => {
    setActiveItem(item);
    setRating(5);
    setTitle("");
    setComment("");
    setFormError(null);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(activeItem.productSlug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: user.name,
          rating,
          title,
          comment,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ?? "Unable to submit review.");
        return;
      }
      setActiveItem(null);
      notify(`Review published for ${activeItem.productName}.`);
      setTab("submitted");
      await load();
    } catch {
      setFormError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm("Delete your review?")) return;
    const res = await fetch(`/api/account/reviews?id=${encodeURIComponent(reviewId)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      notify("Unable to delete review.", "error");
      return;
    }
    notify("Review deleted.", "info");
    await load();
  };

  return (
    <div className="space-y-6">
      {/* Account Nav Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <Link
          href="/account"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          Overview
        </Link>
        <Link
          href="/account/profile"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          Profile &amp; Address
        </Link>
        <Link
          href="/account/orders"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          Order History
        </Link>
        <Link
          href="/account/reviews"
          className="rounded-full border border-brand bg-brand px-4 py-1.5 text-xs font-semibold text-on-brand"
        >
          My Reviews
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Reviews &amp; Feedback</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review parts from your orders and manage the product feedback you have published.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={tab === "pending" ? "primary" : "outline"}
            size="sm"
            pill
            onClick={() => setTab("pending")}
          >
            Waiting for Review ({pending.length})
          </Button>
          <Button
            variant={tab === "submitted" ? "primary" : "outline"}
            size="sm"
            pill
            onClick={() => setTab("submitted")}
          >
            Submitted ({submitted.length})
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : null}

      {!loading && tab === "pending" ? (
        pending.length === 0 ? (
          <EmptyState
            icon={<FiCheckCircle className="h-6 w-6 text-success" />}
            title="You are all caught up"
            description="Every non-cancelled ordered part has been reviewed, or you have not ordered parts yet."
            actionLabel="Browse Parts"
            actionHref="/shop"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pending.map((item) => (
              <Card
                key={`${item.orderNumber}-${item.productSlug}`}
                padding="md"
                className="flex flex-col gap-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.productSlug}`}
                  className="relative h-20 w-24 shrink-0 overflow-hidden rounded-btn border border-border bg-surface"
                >
                  <Image
                    src={item.productImage}
                    alt={item.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="warning">Awaiting Review</Badge>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {item.orderNumber}
                    </span>
                  </div>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="block truncate text-sm font-bold text-ink hover:text-brand"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    Ordered {formatDate(item.orderDate)} · {formatCurrency(item.price)}
                    {item.variantLabel ? ` · ${item.variantLabel}` : ""}
                  </p>
                </div>
                <Button size="sm" pill onClick={() => openModal(item)} className="shrink-0">
                  <FiStar aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Write Review</span>
                </Button>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {!loading && tab === "submitted" ? (
        submitted.length === 0 ? (
          <EmptyState
            icon={<FiMessageSquare className="h-6 w-6" />}
            title="No reviews submitted yet"
            description="Once you rate and review an ordered part, it will be listed here."
          >
            {pending.length > 0 ? (
              <Button size="sm" pill onClick={() => setTab("pending")}>
                Review {pending.length} Waiting Item{pending.length === 1 ? "" : "s"}
              </Button>
            ) : null}
          </EmptyState>
        ) : (
          <div className="space-y-4">
            {submitted.map((rev) => (
              <Card key={rev.id} padding="lg" className="flex flex-col gap-4 sm:flex-row">
                <Link
                  href={`/products/${rev.productSlug}`}
                  className="relative h-20 w-24 shrink-0 overflow-hidden rounded-btn border border-border bg-surface"
                >
                  <Image
                    src={rev.productImage}
                    alt={rev.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/products/${rev.productSlug}`}
                        className="text-sm font-bold text-ink hover:text-brand"
                      >
                        {rev.productName}
                      </Link>
                      {rev.verified ? <Badge tone="success">Verified Buyer</Badge> : null}
                    </div>
                    <span className="text-xs text-ink-muted">{formatDate(rev.createdAt)}</span>
                  </div>
                  <Rating value={rev.rating} />
                  <p className="text-sm font-semibold text-ink">{rev.title}</p>
                  <p className="text-sm text-ink-secondary leading-relaxed">{rev.comment}</p>
                  {rev.canDelete ? (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => void handleDelete(rev.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-brand cursor-pointer"
                      >
                        <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Delete review</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem ? `Review: ${activeItem.productName}` : ""}
        description={
          activeItem ? `Verified purchase from order ${activeItem.orderNumber}` : undefined
        }
        icon={<FiStar className="h-4 w-4" />}
        footer={
          activeItem ? (
            <>
              <span className="text-[11px] text-ink-muted">
                Rating selected: <strong className="text-ink">{rating} / 5</strong>
              </span>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setActiveItem(null)}>
                  Cancel
                </Button>
                <Button type="submit" form="review-modal-form" pill disabled={submitting}>
                  {submitting ? "Publishing..." : "Publish Review"}
                </Button>
              </div>
            </>
          ) : undefined
        }
      >
        {activeItem ? (
          <form id="review-modal-form" onSubmit={handleSubmitReview} className="space-y-4">
            <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
              <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-btn border border-border bg-bg">
                <Image
                  src={activeItem.productImage}
                  alt={activeItem.productName}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{activeItem.productName}</p>
                <p className="text-xs text-ink-muted">Order {activeItem.orderNumber}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-ink">Your Rating</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <FaStar
                      aria-hidden="true"
                      className={`h-6 w-6 ${
                        star <= rating ? "text-rating" : "text-border-strong"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-ink">{rating} / 5</span>
              </div>
            </div>

            <Input
              label="Review Title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Clean bolt-on fit and dependable performance"
            />
            <Textarea
              label="Your Experience"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share installation notes, fitment accuracy, or build quality..."
            />

            {formError ? (
              <div className="rounded-input border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand">
                {formError}
              </div>
            ) : null}
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
