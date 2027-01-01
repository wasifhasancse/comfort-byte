"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiFileText,
  FiHelpCircle,
  FiHome,
  FiLock,
  FiMapPin,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiTruck,
  FiX,
} from "react-icons/fi";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/types";
import { cn, formatCurrency, formatDate } from "@/lib/format";
import { AccountTabs } from "@/components/account/AccountTabs";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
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

const ACTIVE_STATUSES = new Set<OrderStatus>(["Confirmed", "Processing", "Shipped"]);

const TRACKING_STEPS: Array<{
  key: OrderStatus;
  label: string;
  helper: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "Confirmed",
    label: "Confirmed",
    helper: "Order received and queued for fulfillment.",
    icon: FiCheckCircle,
  },
  {
    key: "Processing",
    label: "Processing",
    helper: "Parts are being picked, inspected, and packed in Manchester.",
    icon: FiPackage,
  },
  {
    key: "Shipped",
    label: "Shipped",
    helper: "Dispatched with tracked courier and on the way to your address.",
    icon: FiTruck,
  },
  {
    key: "Delivered",
    label: "Delivered",
    helper: "Handed over to your delivery address.",
    icon: FiHome,
  },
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

function trackingStepIndex(status: OrderStatus): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function paymentMethodLabel(method: OrderRecord["paymentMethod"]): string {
  if (method === "bank_transfer") return "Bank Transfer";
  if (method === "cod") return "Cash on Delivery";
  return "Card";
}

export function OrdersHistory() {
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 6;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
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
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [user]);

  const activeOrders = useMemo(
    () => orders.filter((o) => ACTIVE_STATUSES.has(o.status)),
    [orders]
  );

  const deliveredCount = useMemo(
    () => orders.filter((o) => o.status === "Delivered").length,
    [orders]
  );

  const totalSpent = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "All" && order.status !== filter) return false;
      if (!q) return true;
      const matchNumber = order.orderNumber.toLowerCase().includes(q);
      const matchCity = order.address.city.toLowerCase().includes(q);
      const matchItem = order.items.some(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q)
      );
      return matchNumber || matchCity || matchItem;
    });
  }, [orders, filter, searchQuery]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <AccountTabs active="orders" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-36 w-full" />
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

  const hasFilters = filter !== "All" || searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      <AccountTabs active="orders" />

      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Order History</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Monitor active shipments, review payment status, and download printable receipts.
          </p>
        </div>
        <ButtonLink href="/shop" variant="outline" size="sm" pill>
          <FiShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Continue Shopping</span>
        </ButtonLink>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: "Total Orders",
            value: String(orders.length),
            note: "All time placements",
            icon: FiPackage,
          },
          {
            label: "Current Orders",
            value: String(activeOrders.length),
            note: activeOrders.length > 0 ? "In progress now" : "None running",
            icon: FiClock,
          },
          {
            label: "Delivered",
            value: String(deliveredCount),
            note: "Completed shipments",
            icon: FiCheckCircle,
          },
          {
            label: "Total Spent",
            value: formatCurrency(totalSpent),
            note: "Excludes cancelled",
            icon: FiDollarSign,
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

      {/* Current / Active Orders Showcase */}
      {activeOrders.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-ink">
                  {activeOrders.length === 1 ? "Current Order" : "Current Orders"}
                </h2>
                <Badge tone="brand">
                  {activeOrders.length} Running
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Live progress for orders being prepared or on their way to you.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {activeOrders.map((order) => {
              const stepIdx = trackingStepIndex(order.status);
              const progressPercent = (stepIdx / (TRACKING_STEPS.length - 1)) * 100;
              const currentStep = TRACKING_STEPS[stepIdx];
              const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);

              return (
                <Card key={`active-${order.id}`} padding="none" className="overflow-hidden border-brand-border">
                  {/* Flat top brand accent bar */}
                  <div className="h-1.5 w-full bg-brand" />

                  <div className="space-y-5 p-5 sm:p-6">
                    {/* Header row */}
                    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-extrabold text-ink">
                            {order.orderNumber}
                          </span>
                          <Badge tone={orderTone(order.status)}>{order.status}</Badge>
                          <Badge tone={paymentTone(order.paymentStatus)}>
                            Payment: {order.paymentStatus}
                          </Badge>
                          <Badge tone="neutral">
                            {order.shippingMethod === "express" ? "Express Delivery" : "Standard Delivery"}
                          </Badge>
                        </div>
                        <p className="text-xs text-ink-muted">
                          Placed {formatDate(order.createdAt)} · Estimated arrival{" "}
                          <span className="font-semibold text-ink">
                            {formatDate(order.estimatedDelivery)}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="sm:text-right">
                          <p className="text-[11px] uppercase tracking-wide text-ink-muted">Total</p>
                          <p className="text-xl font-extrabold text-brand">
                            {formatCurrency(order.total)}
                          </p>
                        </div>
                        <ButtonLink
                          href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
                          size="sm"
                          pill
                        >
                          <FiFileText aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>View Receipt</span>
                        </ButtonLink>
                      </div>
                    </div>

                    {/* 4-Step Shipment Progress Tracker */}
                    <div className="rounded-card border border-border bg-surface/60 p-4 sm:p-5 space-y-4">
                      <div className="relative">
                        {/* Background track */}
                        <div className="pointer-events-none absolute left-5 right-5 top-4.5 h-0.5 bg-border hidden sm:block" />
                        {/* Active filled track */}
                        <div
                          className="pointer-events-none absolute left-5 top-4.5 h-0.5 bg-brand transition-all hidden sm:block"
                          style={{
                            width: `calc((100% - 2.5rem) * ${progressPercent / 100})`,
                          }}
                        />

                        <ol className="relative grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-2">
                          {TRACKING_STEPS.map((step, idx) => {
                            const Icon = step.icon;
                            const isDone = idx < stepIdx;
                            const isCurrent = idx === stepIdx;
                            return (
                              <li key={step.key} className="flex sm:flex-col items-center gap-2.5 sm:text-center">
                                <span
                                  className={cn(
                                    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                                    isDone || isCurrent
                                      ? "border-brand bg-brand text-on-brand"
                                      : "border-border bg-bg text-ink-muted",
                                    isCurrent ? "ring-4 ring-brand/15" : ""
                                  )}
                                >
                                  <Icon aria-hidden="true" className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p
                                    className={cn(
                                      "text-xs font-bold",
                                      isDone || isCurrent ? "text-ink" : "text-ink-muted"
                                    )}
                                  >
                                    {step.label}
                                  </p>
                                  <p className="text-[11px] text-ink-muted">
                                    {isDone ? "Completed" : isCurrent ? "In progress" : "Upcoming"}
                                  </p>
                                </div>
                              </li>
                            );
                          })}
                        </ol>
                      </div>

                      <div className="flex flex-col gap-1.5 rounded-btn border border-border bg-bg px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-ink-secondary">
                          <span className="font-bold text-ink">Current stage:</span>{" "}
                          {currentStep.helper}
                        </p>
                        <span className="text-[11px] font-medium text-ink-muted shrink-0">
                          Step {stepIdx + 1} of {TRACKING_STEPS.length}
                        </span>
                      </div>
                    </div>

                    {/* Items preview */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {order.items.slice(0, 4).map((item) => (
                        <Link
                          key={`${item.productId}-${item.variantLabel ?? "d"}`}
                          href={`/products/${item.slug}`}
                          className="flex items-center gap-3 rounded-card border border-border bg-bg p-2.5 hover:border-brand transition-colors"
                        >
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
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
                      {order.items.length > 4 ? (
                        <div className="flex items-center justify-center rounded-card border border-dashed border-border bg-surface/40 p-2.5 text-xs font-medium text-ink-muted">
                          +{order.items.length - 4} more item{order.items.length - 4 === 1 ? "" : "s"}
                        </div>
                      ) : null}
                    </div>

                    {/* Destination & actions footer */}
                    <div className="flex flex-col gap-3 border-t border-border pt-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
                          <span>
                            Delivering to <strong className="text-ink">{order.address.city}</strong>,{" "}
                            {order.address.postalCode}
                          </span>
                        </span>
                        <span className="text-ink-muted">
                          {totalUnits} unit{totalUnits === 1 ? "" : "s"} · {paymentMethodLabel(order.paymentMethod)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/contact?order=${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1 font-semibold text-ink-secondary hover:text-brand"
                        >
                          <FiHelpCircle aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Need help with this order?</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* All Orders Search, Filters & History List */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-ink">All Orders</h2>
            <p className="text-xs text-ink-muted">
              Showing {filtered.length} of {orders.length} order{orders.length === 1 ? "" : "s"}.
            </p>
          </div>

          {orders.length > 0 ? (
            <div className="relative w-full sm:w-72">
              <FiSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search order #, item, SKU, city..."
                aria-label="Search orders"
                className="h-9.5 w-full rounded-full border border-border bg-bg pl-9 pr-9 text-xs text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:text-ink cursor-pointer"
                >
                  <FiX aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          ) : null}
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
            title={orders.length === 0 ? "No orders yet" : "No matching orders"}
            description={
              orders.length === 0
                ? "Once you complete checkout, your orders and delivery tracking updates will appear here."
                : "Try adjusting your search term or switching to another status filter."
            }
          >
            {orders.length === 0 ? (
              <ButtonLink href="/shop" pill>Browse Parts</ButtonLink>
            ) : hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                pill
                onClick={() => {
                  setFilter("All");
                  setSearchQuery("");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : null}
          </EmptyState>
        ) : (
          <div className="space-y-4">
            {filtered
              .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
              .map((order) => {
                const isRunning = ACTIVE_STATUSES.has(order.status);
                const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);
                return (
                  <Card
                    key={order.id}
                    padding="lg"
                    className={cn(
                      "space-y-4",
                      isRunning ? "border-brand-border/80 bg-bg" : ""
                    )}
                  >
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
                          {isRunning ? <Badge tone="neutral">Active</Badge> : null}
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">
                          Placed {formatDate(order.createdAt)} · Estimated delivery{" "}
                          {formatDate(order.estimatedDelivery)} · {totalUnits} unit
                          {totalUnits === 1 ? "" : "s"} · {paymentMethodLabel(order.paymentMethod)}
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
                );
              })}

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
      </section>
    </div>
  );
}
