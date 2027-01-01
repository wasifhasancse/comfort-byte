"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiCheckCircle,
  FiClock,
  FiCornerDownRight,
  FiEdit2,
  FiMessageSquare,
  FiSend,
  FiStar,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import type { OrderStatus, Review } from "@/types";
import { cn, formatCurrency, formatDate } from "@/lib/format";
import { AccountTabs } from "@/components/account/AccountTabs";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Rating } from "@/components/ui/Rating";
import { RatingPicker } from "@/components/ui/RatingPicker";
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

type ModalState =
  | { mode: "create"; item: PendingReviewItem }
  | { mode: "edit"; review: SubmittedReview };

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AccountReviewsView() {
  const { user, authLoading, notify } = useStore();
  const [tab, setTab] = useState<"pending" | "submitted">("pending");
  const [submitted, setSubmitted] = useState<SubmittedReview[]>([]);
  const [pending, setPending] = useState<PendingReviewItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Unified create / edit modal state
  const [modalState, setModalState] = useState<ModalState | null>(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline reply composer state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // Deletion busy tracking
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Submitted sub-filter
  const [submittedFilter, setSubmittedFilter] = useState<"all" | "replies" | "edited">("all");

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

  const averageRating = useMemo(() => {
    if (submitted.length === 0) return null;
    const sum = submitted.reduce((acc, r) => acc + r.rating, 0);
    return (sum / submitted.length).toFixed(1);
  }, [submitted]);

  const totalReplies = useMemo(
    () => submitted.reduce((acc, r) => acc + (r.replies?.length ?? 0), 0),
    [submitted]
  );

  const filteredSubmitted = useMemo(() => {
    if (submittedFilter === "replies") {
      return submitted.filter((r) => (r.replies?.length ?? 0) > 0);
    }
    if (submittedFilter === "edited") {
      return submitted.filter((r) => Boolean(r.updatedAt));
    }
    return submitted;
  }, [submitted, submittedFilter]);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <AccountTabs active="reviews" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <AccountTabs active="reviews" />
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
      </div>
    );
  }

  const openCreateModal = (item: PendingReviewItem) => {
    setModalState({ mode: "create", item });
    setRating(5);
    setTitle("");
    setComment("");
    setFormError(null);
  };

  const openEditModal = (review: SubmittedReview) => {
    setModalState({ mode: "edit", review });
    setRating(review.rating);
    setTitle(review.title);
    setComment(review.comment);
    setFormError(null);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalState) return;
    setSubmitting(true);
    setFormError(null);

    try {
      if (modalState.mode === "create") {
        const res = await fetch(
          `/api/products/${encodeURIComponent(modalState.item.productSlug)}/reviews`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              author: user.name,
              rating,
              title,
              comment,
            }),
          }
        );
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setFormError(data.error ?? "Unable to submit review.");
          return;
        }
        notify(`Review published for ${modalState.item.productName}.`);
        setModalState(null);
        setTab("submitted");
        await load();
      } else {
        const res = await fetch("/api/account/reviews", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: modalState.review.id,
            rating,
            title,
            comment,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setFormError(data.error ?? "Unable to update review.");
          return;
        }
        notify(`Review updated for ${modalState.review.productName}.`);
        setModalState(null);
        await load();
      }
    } catch {
      setFormError("Network error while saving review.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleReplyBox = (reviewId: string) => {
    if (replyingToId === reviewId) {
      setReplyingToId(null);
      setReplyMessage("");
      setReplyError(null);
    } else {
      setReplyingToId(reviewId);
      setReplyMessage("");
      setReplyError(null);
    }
  };

  const handlePostReply = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    const message = replyMessage.trim();
    if (!message) {
      setReplyError("Please enter a reply message.");
      return;
    }
    setReplySubmitting(true);
    setReplyError(null);
    try {
      const res = await fetch("/api/account/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setReplyError(data.error ?? "Unable to post reply.");
        return;
      }
      setReplyingToId(null);
      setReplyMessage("");
      notify("Reply posted.");
      await load();
    } catch {
      setReplyError("Network error while posting reply.");
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleDeleteReview = async (review: SubmittedReview) => {
    if (!window.confirm(`Remove your review for "${review.productName}"?`)) return;
    setBusyKey(`rev-${review.id}`);
    try {
      const res = await fetch(`/api/account/reviews?id=${encodeURIComponent(review.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("Unable to remove review.", "error");
        return;
      }
      notify("Review removed.", "info");
      await load();
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteReply = async (reviewId: string, replyId: string) => {
    if (!window.confirm("Remove this reply?")) return;
    setBusyKey(`rep-${replyId}`);
    try {
      const res = await fetch(
        `/api/account/reviews?id=${encodeURIComponent(reviewId)}&replyId=${encodeURIComponent(replyId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        notify("Unable to remove reply.", "error");
        return;
      }
      notify("Reply removed.", "info");
      await load();
    } finally {
      setBusyKey(null);
    }
  };

  const modalImage =
    modalState?.mode === "create"
      ? modalState.item.productImage
      : modalState?.review.productImage ?? "";
  const modalProductName =
    modalState?.mode === "create"
      ? modalState.item.productName
      : modalState?.review.productName ?? "";

  return (
    <div className="space-y-6">
      <AccountTabs active="reviews" pendingReviewsCount={pending.length} />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Reviews &amp; Feedback</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review ordered parts, update your published feedback, and post follow-up replies.
          </p>
        </div>
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface/70 p-1">
          <button
            type="button"
            onClick={() => setTab("pending")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "pending"
                ? "border-border bg-bg text-ink"
                : "border-transparent text-ink-secondary hover:text-ink"
            )}
          >
            Waiting for Review ({pending.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("submitted")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "submitted"
                ? "border-border bg-bg text-ink"
                : "border-transparent text-ink-secondary hover:text-ink"
            )}
          >
            Published ({submitted.length})
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Waiting for Review",
            value: String(pending.length),
            note: pending.length > 0 ? "Ordered parts ready" : "All caught up",
            icon: FiClock,
          },
          {
            label: "Published Reviews",
            value: String(submitted.length),
            note: "Live on storefront",
            icon: FiCheckCircle,
          },
          {
            label: "Average Rating",
            value: averageRating ? `${averageRating} / 5` : "—",
            note: submitted.length > 0 ? "Across your reviews" : "No ratings yet",
            icon: FiStar,
          },
          {
            label: "Total Replies",
            value: String(totalReplies),
            note: "Follow-ups & responses",
            icon: FiMessageSquare,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} padding="md" className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  {kpi.label}
                </p>
                <p className="mt-1 truncate text-xl font-extrabold text-ink">{kpi.value}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">{kpi.note}</p>
              </div>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
            </Card>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : null}

      {/* Waiting for Review Tab */}
      {!loading && tab === "pending" ? (
        pending.length === 0 ? (
          <EmptyState
            icon={<FiCheckCircle className="h-6 w-6 text-success" />}
            title="You are all caught up"
            description="Every non-cancelled ordered part has been reviewed, or you have not ordered parts yet."
          >
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href="/shop" pill>Browse Parts</ButtonLink>
              {submitted.length > 0 ? (
                <Button variant="outline" size="sm" pill onClick={() => setTab("submitted")}>
                  View Published ({submitted.length})
                </Button>
              ) : null}
            </div>
          </EmptyState>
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
                <Button size="sm" pill onClick={() => openCreateModal(item)} className="shrink-0">
                  <FiStar aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Write Review</span>
                </Button>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {/* Published Reviews Tab */}
      {!loading && tab === "submitted" ? (
        submitted.length === 0 ? (
          <EmptyState
            icon={<FiMessageSquare className="h-6 w-6" />}
            title="No reviews submitted yet"
            description="Once you rate and review an ordered part, it will be listed here where you can edit, reply, or remove it."
          >
            {pending.length > 0 ? (
              <Button size="sm" pill onClick={() => setTab("pending")}>
                Review {pending.length} Waiting Item{pending.length === 1 ? "" : "s"}
              </Button>
            ) : (
              <ButtonLink href="/shop" variant="outline" size="sm" pill>
                Browse Parts
              </ButtonLink>
            )}
          </EmptyState>
        ) : (
          <div className="space-y-4">
            {/* Sub-filters */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all" as const, label: `All (${submitted.length})` },
                {
                  key: "replies" as const,
                  label: `With Replies (${submitted.filter((r) => (r.replies?.length ?? 0) > 0).length})`,
                },
                {
                  key: "edited" as const,
                  label: `Edited (${submitted.filter((r) => Boolean(r.updatedAt)).length})`,
                },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSubmittedFilter(item.key)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    submittedFilter === item.key
                      ? "border-brand bg-brand text-on-brand"
                      : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {filteredSubmitted.length === 0 ? (
              <EmptyState
                compact
                icon={<FiMessageSquare className="h-5 w-5" />}
                title="No reviews match this filter"
                description="Switch back to All to see every review you have published."
              >
                <Button variant="outline" size="sm" pill onClick={() => setSubmittedFilter("all")}>
                  Show All Reviews
                </Button>
              </EmptyState>
            ) : (
              filteredSubmitted.map((rev) => {
                const replies = rev.replies ?? [];
                const isReplying = replyingToId === rev.id;
                const isDeleting = busyKey === `rev-${rev.id}`;

                return (
                  <Card key={rev.id} padding="none" className="overflow-hidden">
                    <div className="p-5 sm:p-6 space-y-4">
                      {/* Review header & body */}
                      <div className="flex flex-col gap-4 sm:flex-row">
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
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/products/${rev.productSlug}`}
                                className="text-sm font-bold text-ink hover:text-brand"
                              >
                                {rev.productName}
                              </Link>
                              {rev.verified ? <Badge tone="success">Verified Buyer</Badge> : null}
                              {rev.updatedAt ? <Badge tone="neutral">Edited</Badge> : null}
                            </div>
                            <span className="text-xs text-ink-muted">
                              {formatDate(rev.createdAt)}
                              {rev.updatedAt ? ` · Updated ${formatDate(rev.updatedAt)}` : ""}
                            </span>
                          </div>

                          <Rating value={rev.rating} />

                          <div className="space-y-1">
                            <p className="text-sm font-bold text-ink">{rev.title}</p>
                            <p className="text-sm text-ink-secondary leading-relaxed">
                              {rev.comment}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            pill
                            onClick={() => openEditModal(rev)}
                          >
                            <FiEdit2 aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant={isReplying ? "secondary" : "outline"}
                            size="sm"
                            pill
                            onClick={() => toggleReplyBox(rev.id)}
                          >
                            <FiCornerDownRight aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>{isReplying ? "Close Reply" : "Reply"}</span>
                          </Button>
                        </div>

                        {rev.canDelete ? (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDeleteReview(rev)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-brand hover:text-brand disabled:opacity-50 cursor-pointer"
                          >
                            <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>{isDeleting ? "Removing..." : "Remove"}</span>
                          </button>
                        ) : null}
                      </div>

                      {/* Existing Replies Thread */}
                      {replies.length > 0 ? (
                        <div className="space-y-2.5 border-l-2 border-border pl-4 pt-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Replies ({replies.length})
                          </p>
                          {replies.map((reply) => {
                            const canRemoveReply =
                              reply.userId === user.id || user.role === "admin";
                            const removingReply = busyKey === `rep-${reply.id}`;
                            return (
                              <div
                                key={reply.id}
                                className="rounded-card border border-border bg-surface/70 p-3.5 space-y-1.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-bg text-[10px] font-bold text-ink"
                                    >
                                      {getInitials(reply.author)}
                                    </span>
                                    <span className="text-xs font-bold text-ink">
                                      {reply.author}
                                    </span>
                                    {reply.role === "admin" ? (
                                      <Badge tone="brand">Store Admin</Badge>
                                    ) : reply.userId === user.id ? (
                                      <Badge tone="neutral">You</Badge>
                                    ) : (
                                      <Badge tone="neutral">Author</Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] text-ink-muted">
                                      {formatDate(reply.createdAt)}
                                    </span>
                                    {canRemoveReply ? (
                                      <button
                                        type="button"
                                        disabled={removingReply}
                                        aria-label="Remove reply"
                                        onClick={() => void handleDeleteReply(rev.id, reply.id)}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-btn border border-border bg-bg text-ink-muted hover:border-brand hover:text-brand disabled:opacity-50 cursor-pointer"
                                      >
                                        <FiTrash2 aria-hidden="true" className="h-3 w-3" />
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                                <p className="text-xs text-ink-secondary leading-relaxed">
                                  {reply.message}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}

                      {/* Inline Reply Composer */}
                      {isReplying ? (
                        <form
                          onSubmit={(e) => void handlePostReply(e, rev.id)}
                          className="rounded-card border border-border bg-surface p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-ink">
                              Post a reply as {user.name}
                            </p>
                            <span className="text-[11px] text-ink-muted">
                              {replyMessage.length} / 600
                            </span>
                          </div>
                          <Textarea
                            aria-label="Reply message"
                            required
                            maxLength={600}
                            rows={3}
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            placeholder="Add an update after more mileage, installation tip, or response..."
                          />
                          {replyError ? (
                            <p className="text-xs font-medium text-brand">{replyError}</p>
                          ) : null}
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              pill
                              onClick={() => toggleReplyBox(rev.id)}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              size="sm"
                              pill
                              disabled={replySubmitting}
                            >
                              <FiSend aria-hidden="true" className="h-3.5 w-3.5" />
                              <span>{replySubmitting ? "Posting..." : "Post Reply"}</span>
                            </Button>
                          </div>
                        </form>
                      ) : null}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        )
      ) : null}

      {/* Unified Create / Edit Review Modal */}
      <Modal
        open={Boolean(modalState)}
        onClose={() => setModalState(null)}
        title={
          modalState
            ? modalState.mode === "create"
              ? `Review: ${modalState.item.productName}`
              : `Edit Review: ${modalState.review.productName}`
            : ""
        }
        description={
          modalState?.mode === "create"
            ? `Verified purchase from order ${modalState.item.orderNumber}`
            : "Update your star rating, title, or experience notes."
        }
        icon={
          modalState?.mode === "edit" ? (
            <FiEdit2 className="h-4 w-4" />
          ) : (
            <FiStar className="h-4 w-4" />
          )
        }
        footer={
          modalState ? (
            <>
              <span className="text-[11px] text-ink-muted">
                Rating selected: <strong className="text-ink">{rating} / 5</strong>
              </span>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setModalState(null)}>
                  Cancel
                </Button>
                <Button type="submit" form="review-modal-form" pill disabled={submitting}>
                  {submitting
                    ? modalState.mode === "edit"
                      ? "Saving..."
                      : "Publishing..."
                    : modalState.mode === "edit"
                      ? "Save Changes"
                      : "Publish Review"}
                </Button>
              </div>
            </>
          ) : undefined
        }
      >
        {modalState ? (
          <form id="review-modal-form" onSubmit={handleModalSubmit} className="space-y-4">
            <div className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
              <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-btn border border-border bg-bg">
                <Image
                  src={modalImage}
                  alt={modalProductName}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{modalProductName}</p>
                <p className="text-xs text-ink-muted">
                  {modalState.mode === "create"
                    ? `Order ${modalState.item.orderNumber}`
                    : `Published ${formatDate(modalState.review.createdAt)}`}
                </p>
              </div>
            </div>

            <Input
              label="Posting As (From Your Profile)"
              value={user.name}
              disabled
              readOnly
              hint="Author name is locked to your account profile."
            />

            <RatingPicker value={rating} onChange={setRating} label="Your Rating" size="md" />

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
                label="Your Experience"
                required
                maxLength={1200}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share installation notes, fitment accuracy, or build quality..."
              />
              <p className="text-right text-[11px] text-ink-muted">
                {comment.length} / 1200 characters
              </p>
            </div>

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
