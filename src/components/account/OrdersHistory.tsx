"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FiLock, FiPackage } from "react-icons/fi";
import type { OrderRecord } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function OrdersHistory() {
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/orders");
        if (res.ok && !cancelled) {
          const data = (await res.json()) as { orders?: OrderRecord[] };
          setOrders(data.orders ?? []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={<FiLock className="h-6 w-6" />}
        title="Sign in to view your orders"
        description="Or look up any single order by number and email on the Support page."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/auth/login" pill>Sign In</ButtonLink>
          <ButtonLink href="/support#track-order" variant="outline" pill>
            Track Guest Order
          </ButtonLink>
        </div>
      </EmptyState>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<FiPackage className="h-6 w-6" />}
        title="No orders yet"
        description="Once you complete checkout, your orders and delivery tracking updates will appear here."
        actionLabel="Browse Parts"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="space-y-5">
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
          className="rounded-full border border-brand bg-brand px-4 py-1.5 text-xs font-semibold text-on-brand"
        >
          Order History
        </Link>
        <Link
          href="/account/reviews"
          className="rounded-full border border-border bg-bg px-4 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
        >
          My Reviews
        </Link>
      </div>
      {orders
        .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
        .map((order) => (
        <Card key={order.id} padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <p className="font-mono text-sm font-bold text-ink">{order.orderNumber}</p>
              <p className="text-xs text-ink-muted">
                Placed {formatDate(order.createdAt)} · Estimated delivery{" "}
                {formatDate(order.estimatedDelivery)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone="success">{order.status}</Badge>
              <span className="text-base font-bold text-brand">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-ink-secondary">
              {order.items.length} item{order.items.length === 1 ? "" : "s"}:{" "}
              {order.items.map((i) => `${i.name} (×${i.quantity})`).join(", ")}
            </p>
            <Link
              href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
              className="text-xs font-semibold text-brand hover:underline"
            >
              View Receipt
            </Link>
          </div>
        </Card>
      ))}
      <div className="rounded-card border border-border bg-bg overflow-hidden">
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={orders.length}
          onPageChange={setPage}
          className="border-t-0"
        />
      </div>
    </div>
  );
}
