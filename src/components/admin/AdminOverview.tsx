"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiArrowRight,
  FiAward,
  FiBox,
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiInbox,
  FiMail,
  FiRefreshCw,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import type { AdminDashboardStats, OrderStatus, PaymentStatus } from "@/types";
import { cn, formatCurrency, formatDate } from "@/lib/format";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { AdminOverviewSkeleton } from "@/components/ui/Skeleton";

function paymentTone(status: PaymentStatus): BadgeTone {
  if (status === "Paid") return "success";
  if (status === "Pending") return "warning";
  if (status === "Failed") return "brand";
  return "neutral";
}

function orderTone(status: OrderStatus): BadgeTone {
  if (status === "Delivered") return "success";
  if (status === "Cancelled") return "brand";
  if (status === "Shipped" || status === "Processing") return "warning";
  return "neutral";
}

export function AdminOverview() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(null);

  const loadStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const data = (await res.json()) as AdminDashboardStats & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to load dashboard stats.");
        return;
      }
      setStats(data);
      setLastSynced(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date())
      );
    } catch {
      setError("Network error while loading dashboard.");
    } finally {
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadStats(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [loadStats]);

  if (error) {
    return (
      <Card padding="lg" className="space-y-3">
        <p className="text-sm text-brand">{error}</p>
        <Button variant="outline" size="sm" onClick={() => void loadStats(true)}>
          Retry
        </Button>
      </Card>
    );
  }

  if (!stats) {
    return <AdminOverviewSkeleton />;
  }

  const kpis = [
    {
      label: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      note: `${formatCurrency(stats.paidRevenue)} settled`,
      href: "/admin/orders",
      linkLabel: "View orders",
      icon: FiDollarSign,
    },
    {
      label: "Orders",
      value: String(stats.totalOrders),
      note: `${stats.activeOrders} active · Avg ${formatCurrency(stats.avgOrderValue)}`,
      href: "/admin/orders",
      linkLabel: "Manage fulfillment",
      icon: FiShoppingBag,
    },
    {
      label: "Pending Payments",
      value: formatCurrency(stats.pendingPaymentsAmount),
      note: `${stats.pendingPaymentsCount} awaiting settlement`,
      href: "/admin/orders",
      linkLabel: "Review payments",
      icon: FiClock,
    },
    {
      label: "Catalog & Stock",
      value: `${stats.totalProducts} parts`,
      note: `${stats.totalCategories} categories · ${stats.lowStockCount} low stock`,
      href: "/admin/products",
      linkLabel: "Open catalog",
      icon: FiBox,
    },
  ];

  const secondaryMetrics = [
    {
      label: "Partner Brands",
      value: stats.totalBrands,
      href: "/admin/brands",
      icon: FiAward,
    },
    {
      label: "Registered Customers",
      value: stats.totalCustomers,
      href: "/admin/customers",
      icon: FiUsers,
    },
    {
      label: "Open Inquiries",
      value: stats.openInquiries,
      href: "/admin/inquiries",
      icon: FiInbox,
    },
    {
      label: "Newsletter Subscribers",
      value: stats.subscriberCount,
      href: "/admin/inquiries",
      icon: FiMail,
    },
  ];

  const attentionItems = [
    {
      label: "Pending Payments",
      count: stats.pendingPaymentsCount,
      href: "/admin/orders",
      tone: stats.pendingPaymentsCount > 0 ? "warning" : "success",
      detail:
        stats.pendingPaymentsCount > 0
          ? `${formatCurrency(stats.pendingPaymentsAmount)} awaiting verification`
          : "All payments settled",
    },
    {
      label: "Low Stock Parts",
      count: stats.lowStockCount,
      href: "/admin/products?stock=low",
      tone: stats.lowStockCount > 0 ? "brand" : "success",
      detail:
        stats.lowStockCount > 0
          ? "Review SKUs with 10 or fewer units"
          : "All products stocked",
    },
    {
      label: "Open Inquiries",
      count: stats.openInquiries,
      href: "/admin/inquiries",
      tone: stats.openInquiries > 0 ? "warning" : "success",
      detail:
        stats.openInquiries > 0
          ? "Customer messages waiting reply"
          : "Inbox cleared",
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Dashboard Overview</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Revenue analytics, fulfillment queues, payment status, and inventory health.
            {lastSynced ? (
              <span className="ml-2 text-xs text-ink-muted">· Updated {lastSynced}</span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            pill
            disabled={refreshing}
            onClick={() => void loadStats(true)}
          >
            <FiRefreshCw
              aria-hidden="true"
              className={cn("h-3.5 w-3.5", refreshing ? "animate-spin" : "")}
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </Button>
          <ButtonLink href="/admin/orders" variant="secondary" size="sm" pill>
            Orders
          </ButtonLink>
          <ButtonLink href="/admin/products" variant="primary" size="sm" pill>
            Add Product
          </ButtonLink>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} padding="md" className="flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    {kpi.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-ink truncate">
                    {kpi.value}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">{kpi.note}</p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                  <Icon aria-hidden="true" className="h-4.5 w-4.5" />
                </span>
              </div>
              <Link
                href={kpi.href}
                className="inline-flex items-center gap-1 border-t border-border pt-2.5 text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
              >
                <span>{kpi.linkLabel}</span>
                <FiArrowRight aria-hidden="true" className="h-3 w-3" />
              </Link>
            </Card>
          );
        })}
      </div>

      {/* Action Queue Strip */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {attentionItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group flex items-center justify-between gap-3 rounded-card border border-border bg-bg px-4 py-3.5 transition-colors hover:border-brand"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {item.count > 0 ? (
                <FiAlertCircle
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    item.tone === "brand" ? "text-brand" : "text-warning"
                  )}
                />
              ) : (
                <FiCheckCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink group-hover:text-brand transition-colors">
                  {item.label}
                </p>
                <p className="truncate text-[11px] text-ink-muted">{item.detail}</p>
              </div>
            </div>
            <Badge tone={item.tone}>{item.count}</Badge>
          </Link>
        ))}
      </div>

      {/* Secondary Uniform Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {secondaryMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Link key={metric.label} href={metric.href} className="block">
              <Card
                padding="sm"
                className="flex items-center justify-between gap-3 hover:border-brand transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-muted">{metric.label}</p>
                  <p className="mt-0.5 text-xl font-extrabold text-ink">{metric.value}</p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-ink-secondary">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Dynamic Recharts Panels */}
      <AdminCharts stats={stats} />

      {/* Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <Card padding="none" className="xl:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-ink">Recent Orders</h2>
              <p className="text-xs text-ink-muted">Latest customer purchases across the store</p>
            </div>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand hover:underline">
              View All Orders
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="p-5">
              <EmptyState
                compact
                icon={<FiShoppingBag className="h-5 w-5" />}
                title="No orders recorded yet"
                description="Customer orders will appear here as soon as checkout is completed."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                  <tr>
                    <th className="px-5 py-3 w-10">#</th>
                    <th className="px-3 py-3">Order</th>
                    <th className="px-3 py-3">Customer</th>
                    <th className="px-3 py-3">Order Status</th>
                    <th className="px-3 py-3">Payment</th>
                    <th className="px-5 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.recentOrders.map((order, idx) => (
                    <tr key={order.id} className="hover:bg-surface/40">
                      <td className="px-5 py-3.5 font-mono text-xs text-ink-muted">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-3.5 font-mono text-xs font-semibold text-ink">
                        <div>{order.orderNumber}</div>
                        <div className="font-sans font-normal text-[11px] text-ink-muted">
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-xs text-ink-secondary">
                        <div className="font-medium text-ink">{order.address.fullName}</div>
                        <div className="truncate max-w-44">{order.customerEmail}</div>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={orderTone(order.status)}>{order.status}</Badge>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={paymentTone(order.paymentStatus)}>
                          {order.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-ink">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card padding="lg" className="xl:col-span-4 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-base font-bold text-ink">Low Stock Alerts</h2>
              <p className="text-xs text-ink-muted">Items needing restock</p>
            </div>
            <Link href="/admin/products" className="text-xs font-semibold text-brand hover:underline">
              Restock
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <EmptyState
              compact
              icon={<FiCheckCircle className="h-5 w-5 text-success" />}
              title="Inventory looks healthy"
              description="No products are currently at or below the low-stock threshold."
            />
          ) : (
            <ul className="divide-y divide-border text-xs">
              {stats.lowStockProducts.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/products?q=${encodeURIComponent(item.sku)}`}
                    className="flex items-center justify-between gap-2 py-2.5 hover:bg-surface/60 rounded-btn px-1 -mx-1 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{item.name}</p>
                      <p className="text-ink-muted">
                        {item.categoryName} · {item.sku}
                      </p>
                    </div>
                    <Badge tone={item.stock === 0 ? "brand" : "warning"}>
                      {item.stock} left
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
