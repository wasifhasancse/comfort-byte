"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiBox,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import type { AdminDashboardStats, OrderStatus, PaymentStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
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

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        const data = (await res.json()) as AdminDashboardStats & { error?: string };
        if (!res.ok) {
          if (!cancelled) setError(data.error ?? "Failed to load dashboard stats.");
          return;
        }
        if (!cancelled) setStats(data);
      } catch {
        if (!cancelled) setError("Network error while loading dashboard.");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <Card padding="lg">
        <p className="text-sm text-brand">{error}</p>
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
      icon: FiDollarSign,
    },
    {
      label: "Orders",
      value: String(stats.totalOrders),
      note: `${stats.activeOrders} active · Avg ${formatCurrency(stats.avgOrderValue)}`,
      icon: FiShoppingBag,
    },
    {
      label: "Pending Payments",
      value: formatCurrency(stats.pendingPaymentsAmount),
      note: `${stats.pendingPaymentsCount} awaiting settlement`,
      icon: FiClock,
    },
    {
      label: "Catalog & Stock",
      value: `${stats.totalProducts} parts`,
      note: `${stats.totalCategories} categories · ${stats.lowStockCount} low stock`,
      icon: FiBox,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Dashboard Overview</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Live revenue analytics, fulfillment status, payment shares, and inventory health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/admin/orders" variant="outline" size="sm" pill>
            Manage Orders
          </ButtonLink>
          <ButtonLink href="/admin/categories" variant="secondary" size="sm" pill>
            Manage Categories
          </ButtonLink>
          <ButtonLink href="/admin/products" variant="primary" size="sm" pill>
            Manage Products
          </ButtonLink>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} padding="md" className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  {kpi.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-ink truncate">{kpi.value}</p>
                <p className="mt-1 text-xs text-ink-secondary">{kpi.note}</p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <Icon aria-hidden="true" className="h-4.5 w-4.5" />
              </span>
            </Card>
          );
        })}
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-muted">Partner Brands</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{stats.totalBrands}</p>
          </div>
          <FiCreditCard aria-hidden="true" className="h-4 w-4 text-ink-muted" />
        </Card>
        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-muted">Registered Customers</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{stats.totalCustomers}</p>
          </div>
          <FiUsers aria-hidden="true" className="h-4 w-4 text-ink-muted" />
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-muted">Open Inquiries</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{stats.openInquiries}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-ink-muted">Newsletter Subscribers</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{stats.subscriberCount}</p>
        </Card>
      </div>

      {/* Dynamic Recharts Panels */}
      <AdminCharts stats={stats} />

      {/* Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card padding="lg" className="xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand hover:underline">
              Manage All Orders
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <EmptyState
              compact
              icon={<FiShoppingBag className="h-5 w-5" />}
              title="No orders recorded yet"
              description="Customer orders will appear here as soon as checkout is completed."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-ink-muted">
                  <tr>
                    <th className="py-2.5 pr-3 w-10">#</th>
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Order Status</th>
                    <th className="py-2.5 pr-3">Payment</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.recentOrders.map((order, idx) => (
                    <tr key={order.id} className="hover:bg-surface/40">
                      <td className="py-3 pr-3 font-mono text-xs text-ink-muted">
                        {idx + 1}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-ink">
                        <div>{order.orderNumber}</div>
                        <div className="font-sans font-normal text-[11px] text-ink-muted">
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-xs text-ink-secondary">
                        <div className="font-medium text-ink">{order.address.fullName}</div>
                        <div>{order.customerEmail}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge tone={orderTone(order.status)}>{order.status}</Badge>
                      </td>
                      <td className="py-3 pr-3">
                        <Badge tone={paymentTone(order.paymentStatus)}>
                          {order.paymentStatus}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-bold text-ink">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card padding="lg" className="xl:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Low Stock Alerts</h2>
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
                <li key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{item.name}</p>
                    <p className="text-ink-muted">
                      {item.categoryName} · {item.sku}
                    </p>
                  </div>
                  <Badge tone={item.stock === 0 ? "brand" : "warning"}>
                    {item.stock} left
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
