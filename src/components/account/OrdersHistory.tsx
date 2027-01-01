"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiFileText, FiLock, FiPackage } from "react-icons/fi";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/types";
import { cn, formatCurrency, formatDate } from "@/lib/format";
import { AccountTabs } from "@/components/account/AccountTabs";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

const STATUS_FILTERS: Array<"All" | OrderStatus> = [
  "All",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function orderTone(status: OrderStatus): BadgeTone {
  if (status === "Delivered") return "success";
  if (status === "Cancelled") return "brand";
  if (status === "Shipped" || status === "Processing") return "warning";
  return "neutral";
}

function paymentTone(status: PaymentStatus): BadgeTone {
  if (status === "Paid") return "success";
  if (status === "Pending") return "warning";
  if (status === "Failed") return "brand";
  return "neutral";
}

export function OrdersHistory() {
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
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

  const filtered = useMemo(() => {
    if (filter === "All") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <AccountTabs active="orders" />
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <AccountTabs active="orders" />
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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AccountTabs active="orders" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Order History</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Track deliveries, review payment status, and open printable receipts.
          </p>
        </div>
        <span className="text-xs font-medium text-ink-muted">
          {orders.length} total {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {orders.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === "All"
                ? orders.length
                : orders.filter((o) => o.status === st).length;
            if (st !== "All" && count === 0) return null;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setFilter(st);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  filter === st
                    ? "border-brand bg-brand text-on-brand"
                    : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                )}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FiPackage className="h-6 w-6" />}
          title={orders.length === 0 ? "No orders yet" : `No ${filter.toLowerCase()} orders`}
          description={
            orders.length === 0
              ? "Once you complete checkout, your orders and delivery tracking updates will appear here."
              : "Switch to another status filter to view the rest of your order history."
          }
          actionLabel={orders.length === 0 ? "Browse Parts" : undefined}
          actionHref={orders.length === 0 ? "/shop" : undefined}
        />
      ) : (
        <div className="space-y-4">
          {filtered
            .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            .map((order) => (
              <Card key={order.id} padding="lg" className="space-y-4">
                <div className="flex flex-col gap-3 border-b border-border pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-sm font-bold text-ink">
                        {order.orderNumber}
                      </p>
                      <Badge tone={orderTone(order.status)}>{order.status}</Badge>
                      <Badge tone={paymentTone(order.paymentStatus)}>
                        Payment: {order.paymentStatus}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Placed {formatDate(order.createdAt)} · Estimated delivery{" "}
                      {formatDate(order.estimatedDelivery)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-lg font-extrabold text-brand">
                      {formatCurrency(order.total)}
                    </span>
                    <ButtonLink
                      href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
                      variant="outline"
                      size="sm"
                      pill
                    >
                      <FiFileText aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Receipt</span>
                    </ButtonLink>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {order.items.slice(0, 3).map((item) => (
                    <Link
                      key={`${item.productId}-${item.variantLabel ?? "d"}`}
                      href={`/products/${item.slug}`}
                      className="flex items-center gap-3 rounded-card border border-border bg-surface/60 p-2.5 hover:border-brand transition-colors"
                    >
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-btn border border-border bg-bg">
                        <Image
                          src={item.image || "/images/part-brakes.jpg"}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="truncate font-semibold text-ink">{item.name}</p>
                        <p className="text-ink-muted">
                          Qty {item.quantity} · {formatCurrency(item.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                  {order.items.length > 3 ? (
                    <div className="flex items-center justify-center rounded-card border border-dashed border-border bg-surface/40 p-2.5 text-xs font-medium text-ink-muted">
                      +{order.items.length - 3} more item{order.items.length - 3 === 1 ? "" : "s"}
                    </div>
                  ) : null}
                </div>
              </Card>
            ))}

          {filtered.length > PAGE_SIZE ? (
            <div className="rounded-card border border-border bg-bg overflow-hidden">
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={filtered.length}
                onPageChange={setPage}
                className="border-t-0"
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
