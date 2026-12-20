"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FiBarChart2 } from "react-icons/fi";
import type { AdminDashboardStats } from "@/types";
import { formatCurrency } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

const PAYMENT_COLORS: Record<string, string> = {
  Paid: "#15803d",
  Pending: "#d97706",
  Failed: "#d71920",
  Refunded: "#6b7280",
};

const ORDER_COLORS: Record<string, string> = {
  Confirmed: "#111318",
  Processing: "#4b5563",
  Shipped: "#d97706",
  Delivered: "#15803d",
  Cancelled: "#d71920",
};

export function AdminCharts({ stats }: { stats: AdminDashboardStats }) {
  const hasRevenue = stats.revenueSeries.length > 0;
  const hasCategories = stats.productsByCategory.length > 0;
  const hasPayments = stats.paymentsByStatus.length > 0;
  const hasOrderStatuses = stats.ordersByStatus.length > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Revenue & Orders Trend */}
        <Card padding="lg" className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-ink">Revenue Trend (Last 30 Days)</h2>
              <p className="text-xs text-ink-muted">
                Daily active order revenue pulled directly from Neon Postgres
              </p>
            </div>
            <span className="text-xs font-semibold text-brand">
              {formatCurrency(stats.totalRevenue)} total
            </span>
          </div>

          {!hasRevenue ? (
            <EmptyState
              compact
              icon={<FiBarChart2 className="h-5 w-5" />}
              title="No recent order activity"
              description="Revenue points will plot here automatically as customer orders are placed."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.revenueSeries}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
                    axisLine={{ stroke: "var(--color-border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `£${v}`}
                    width={56}
                  />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      name === "revenue" ? formatCurrency(Number(value)) : String(value),
                      name === "revenue" ? "Revenue" : "Orders",
                    ]}
                    contentStyle={{
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--color-brand)"
                    strokeWidth={2.25}
                    fill="var(--color-brand-soft)"
                    fillOpacity={0.75}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Payment Status Donut */}
        <Card padding="lg" className="xl:col-span-4 space-y-4">
          <div>
            <h2 className="text-base font-bold text-ink">Payment Status</h2>
            <p className="text-xs text-ink-muted">Share of order value by settlement state</p>
          </div>

          {!hasPayments ? (
            <EmptyState
              compact
              icon={<FiBarChart2 className="h-5 w-5" />}
              title="No payments recorded"
              description="Payment shares appear once orders are created."
            />
          ) : (
            <div className="space-y-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.paymentsByStatus}
                      dataKey="amount"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {stats.paymentsByStatus.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={PAYMENT_COLORS[entry.status] ?? "#6b7280"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: unknown) => formatCurrency(Number(value))}
                      contentStyle={{
                        backgroundColor: "var(--color-bg)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2 border-t border-border pt-3 text-xs">
                {stats.paymentsByStatus.map((row) => (
                  <li key={row.status} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-ink-secondary">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PAYMENT_COLORS[row.status] ?? "#6b7280" }}
                      />
                      <span className="font-medium text-ink">{row.status}</span>
                      <span>({row.count})</span>
                    </span>
                    <span className="font-bold text-ink">{formatCurrency(row.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      {/* Category Inventory & Order Status Bar Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card padding="lg" className="xl:col-span-7 space-y-4">
          <div>
            <h2 className="text-base font-bold text-ink">Inventory Stock by Category</h2>
            <p className="text-xs text-ink-muted">
              Available units across top storefront categories
            </p>
          </div>

          {!hasCategories ? (
            <EmptyState
              compact
              icon={<FiBarChart2 className="h-5 w-5" />}
              title="No categories found"
              description="Add categories to track product distribution."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.productsByCategory}
                  margin={{ top: 8, right: 12, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: "var(--color-ink-muted)" }}
                    axisLine={{ stroke: "var(--color-border)" }}
                    tickLine={false}
                    interval={0}
                    angle={-18}
                    textAnchor="end"
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      String(value),
                      name === "stock" ? "Units in Stock" : "Products",
                    ]}
                    contentStyle={{
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="stock"
                    fill="var(--color-ink)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card padding="lg" className="xl:col-span-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-ink">Orders by Fulfillment Status</h2>
            <p className="text-xs text-ink-muted">Live breakdown across order stages</p>
          </div>

          {!hasOrderStatuses ? (
            <EmptyState
              compact
              icon={<FiBarChart2 className="h-5 w-5" />}
              title="No order breakdown yet"
              description="Order stage bars populate as customers place orders."
            />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.ordersByStatus}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--color-ink-muted)" }}
                    axisLine={{ stroke: "var(--color-border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    tick={{ fontSize: 12, fill: "var(--color-ink)" }}
                    axisLine={false}
                    tickLine={false}
                    width={84}
                  />
                  <Tooltip
                    formatter={(value: unknown) => [String(value), "Orders"]}
                    contentStyle={{
                      backgroundColor: "var(--color-bg)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {stats.ordersByStatus.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={ORDER_COLORS[entry.status] ?? "#4b5563"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
