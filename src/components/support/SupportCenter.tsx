"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import type { OrderRecord } from "@/types";
import { FAQ_ITEMS } from "@/lib/catalog";
import { cn, formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function SupportCenter() {
  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [tracked, setTracked] = useState<OrderRecord | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setTrackError(null);
    setTracked(null);
    try {
      const qs = new URLSearchParams({
        orderNumber: orderNumber.trim(),
        email: email.trim(),
      });
      const res = await fetch(`/api/orders?${qs.toString()}`);
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setTrackError(data.error ?? "Order not found.");
      } else {
        setTracked(data.order);
      }
    } catch {
      setTrackError("Network error while looking up order.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Order Tracking */}
      <Card id="track-order" padding="lg" surface="surface" className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">Track Your Order</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Enter your order number and email address to view live dispatch status. Sample order:{" "}
            <span className="font-mono text-ink">AI-2026-1001</span> /{" "}
            <span className="font-mono text-ink">demo@aiautomotive.example</span>
          </p>
        </div>

        <form onSubmit={handleTrack} className="grid gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <Input
              label="Order Number"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="AI-2026-1001"
            />
          </div>
          <div className="sm:col-span-5">
            <Input
              label="Order Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@aiautomotive.example"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" fullWidth disabled={searching}>
              <FiSearch aria-hidden="true" className="h-4 w-4" />
              <span>{searching ? "..." : "Track"}</span>
            </Button>
          </div>
        </form>

        {trackError ? (
          <p className="text-xs font-medium text-brand">{trackError}</p>
        ) : null}

        {tracked ? (
          <div className="rounded-card border border-border bg-bg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-bold text-ink">{tracked.orderNumber}</p>
                <p className="text-xs text-ink-muted">
                  Ordered {formatDate(tracked.createdAt)} · Estimated delivery{" "}
                  {formatDate(tracked.estimatedDelivery)}
                </p>
              </div>
              <Badge tone="success">{tracked.status}</Badge>
            </div>
            <p className="text-sm text-ink-secondary">
              {tracked.items.length} item(s) · Total:{" "}
              <strong className="text-ink">{formatCurrency(tracked.total)}</strong>
            </p>
            <Link
              href={`/order-confirmation/${encodeURIComponent(tracked.orderNumber)}`}
              className="inline-block text-xs font-semibold text-brand hover:underline"
            >
              Open Full Receipt
            </Link>
          </div>
        ) : null}
      </Card>

      {/* FAQs */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
        <div className="divide-y divide-border rounded-card border border-border bg-bg overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaq === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-surface transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge tone="neutral">{item.category}</Badge>
                    <span className="text-sm font-semibold text-ink">{item.question}</span>
                  </div>
                  <FiChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 text-ink-muted shrink-0 transition-transform duration-150",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-border bg-surface/60 px-5 py-4 text-sm text-ink-secondary leading-relaxed">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
