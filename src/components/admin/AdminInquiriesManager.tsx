"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiInbox, FiMail, FiTrash2 } from "react-icons/fi";
import type { ContactInquiry, NewsletterSubscriber, Review } from "@/types";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AdminInquiriesManager() {
  const { notify } = useStore();
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tab, setTab] = useState<"inquiries" | "reviews" | "subscribers">("inquiries");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          inquiries: ContactInquiry[];
          subscribers: NewsletterSubscriber[];
          reviews: Review[];
        };
        setInquiries(data.inquiries);
        setSubscribers(data.subscribers);
        setReviews(data.reviews);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const toggleStatus = async (item: ContactInquiry) => {
    await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        status: item.status === "Resolved" ? "Open" : "Resolved",
      }),
    });
    notify("Inquiry status updated.", "info");
    await load();
  };

  const remove = async (type: "inquiry" | "review", id: string) => {
    await fetch(`/api/admin/inquiries?type=${type}&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    notify("Deleted.", "info");
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title font-extrabold text-ink">Inquiries, Reviews &amp; Subscribers</h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Moderate customer reviews, resolve contact messages, and view newsletter subscribers.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "inquiries" as const, label: `Inquiries (${inquiries.length})` },
          { id: "reviews" as const, label: `Reviews (${reviews.length})` },
          { id: "subscribers" as const, label: `Subscribers (${subscribers.length})` },
        ].map((item) => (
          <Button
            key={item.id}
            variant={tab === item.id ? "primary" : "outline"}
            size="sm"
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : null}

      {!loading && tab === "inquiries" ? (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <EmptyState
              compact
              icon={<FiInbox className="h-5 w-5" />}
              title="No contact inquiries yet"
              description="Messages submitted through the Contact page will show up here for follow-up."
            />
          ) : (
            inquiries.map((inq) => (
              <Card key={inq.id} padding="md" className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink text-sm">{inq.subject}</span>
                    <Badge tone={inq.status === "Resolved" ? "success" : "warning"}>
                      {inq.status ?? "Open"}
                    </Badge>
                  </div>
                  <span className="text-xs text-ink-muted">{formatDate(inq.createdAt)}</span>
                </div>
                <p className="text-xs text-ink-secondary">
                  From <strong>{inq.name}</strong> ({inq.email})
                  {inq.orderNumber ? ` · Order ${inq.orderNumber}` : ""}
                </p>
                <p className="text-sm text-ink">{inq.message}</p>
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => void toggleStatus(inq)}>
                    {inq.status === "Resolved" ? "Reopen" : "Mark Resolved"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void remove("inquiry", inq.id)}
                  >
                    <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5 text-brand" />
                    <span>Delete</span>
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : null}

      {!loading && tab === "reviews" ? (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Review</th>
                  <th className="px-4 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((r, idx) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                      {r.productSlug}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-ink">{r.author}</td>
                    <td className="px-4 py-3 text-xs">{r.rating}/5</td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-ink">{r.title}</p>
                      <p className="text-ink-secondary max-w-md truncate">{r.comment}</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void remove("review", r.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border text-ink-secondary hover:text-brand hover:border-brand cursor-pointer"
                      >
                        <FiTrash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {!loading && tab === "subscribers" ? (
        <Card padding="none" className="overflow-hidden">
          {subscribers.length === 0 ? (
            <div className="p-5">
              <EmptyState
                compact
                icon={<FiMail className="h-5 w-5" />}
                title="No newsletter subscribers yet"
                description="Emails submitted via the homepage signup strip will be listed here."
              />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Subscribed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subscribers.map((s, idx) => (
                  <tr key={s.email}>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 text-sm text-ink">{s.email}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      {formatDate(s.subscribedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      ) : null}
    </div>
  );
}
