"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiDownload, FiExternalLink, FiEye, FiShoppingBag } from "react-icons/fi";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { csvCell } from "@/lib/product-codes";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

const ORDER_STATUSES: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["Pending", "Paid", "Failed", "Refunded"];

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

export function AdminOrdersManager() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPayment, setFilterPayment] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const [active, setActive] = useState<OrderRecord | null>(null);
  const [status, setStatus] = useState<OrderStatus>("Confirmed");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Pending");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("q", search.trim());
      if (filterStatus) qs.set("status", filterStatus);
      if (filterPayment) qs.set("paymentStatus", filterPayment);
      const res = await fetch(`/api/admin/orders?${qs.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items: OrderRecord[] };
        setOrders(data.items);
      }
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus, filterPayment]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
  }, [load]);

  const openOrder = (order: OrderRecord) => {
    setActive(order);
    setStatus(order.status);
    setPaymentStatus(order.paymentStatus);
    setPaymentReference(order.paymentReference ?? "");
    setPaymentNotes(order.paymentNotes ?? "");
    setEstimatedDelivery(order.estimatedDelivery);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(active.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          paymentStatus,
          paymentReference,
          paymentNotes,
          estimatedDelivery,
        }),
      });
      if (!res.ok) {
        notify("Failed to update order.", "error");
        return;
      }
      setActive(null);
      notify(`Updated ${active.orderNumber}.`);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const totalShown = orders.reduce((acc, o) => acc + (o.status === "Cancelled" ? 0 : o.total), 0);
  const pendingCount = orders.filter((o) => o.paymentStatus === "Pending").length;
  const activeCount = orders.filter((o) =>
    o.status === "Confirmed" || o.status === "Processing" || o.status === "Shipped"
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const handleExportCsv = () => {
    const header = [
      "Order Number",
      "Date",
      "Customer Name",
      "Customer Email",
      "Phone",
      "City",
      "Postcode",
      "Items",
      "Payment Method",
      "Payment Status",
      "Order Status",
      "Payment Ref",
      "Total (GBP)",
    ];
    const rows = orders.map((o) => [
      o.orderNumber,
      formatDate(o.createdAt),
      o.address.fullName,
      o.customerEmail,
      o.address.phone,
      o.address.city,
      o.address.postalCode,
      o.items.reduce((sum, i) => sum + i.quantity, 0),
      o.paymentMethod,
      o.paymentStatus,
      o.status,
      o.paymentReference ?? "",
      o.total.toFixed(2),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-automotive-orders.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${orders.length} order(s) to CSV.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title font-extrabold text-ink">Orders &amp; Payments</h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Track fulfillment, verify customer payments, record references, and export reports.
          </p>
        </div>
        <Button variant="outline" onClick={handleExportCsv} disabled={orders.length === 0}>
          <FiDownload aria-hidden="true" className="h-4 w-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      {/* Orders KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: "Total Orders", value: String(orders.length), note: "Matching current filter" },
          { label: "Active Fulfillment", value: String(activeCount), note: "Confirmed, processing, shipped" },
          { label: "Pending Payments", value: String(pendingCount), note: "Awaiting settlement" },
          { label: "Active Revenue", value: formatCurrency(totalShown), note: `${deliveredCount} delivered` },
        ].map((kpi) => (
          <Card key={kpi.label} padding="md">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              {kpi.label}
            </p>
            <p className="mt-1 text-xl font-extrabold text-ink">{kpi.value}</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">{kpi.note}</p>
          </Card>
        ))}
      </div>

      {/* Filter Bar */}
      <Card padding="sm" className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, email, payment ref..."
            className="h-10 w-full rounded-input border border-border-strong bg-bg px-3.5 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Order Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}>
            <option value="">All Payment Statuses</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : orders.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiShoppingBag className="h-5 w-5" />}
              title="No matching orders"
              description="Clear your search or status filters to view all customer orders."
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setFilterStatus("");
                  setFilterPayment("");
                }}
              >
                Reset Filters
              </Button>
            </EmptyState>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((order, idx) => (
                  <tr key={order.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-ink">{order.orderNumber}</p>
                      <p className="text-[11px] text-ink-muted">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-ink">{order.address.fullName}</p>
                      <p className="text-ink-muted">{order.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-ink-secondary">
                      {order.paymentMethod.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={paymentTone(order.paymentStatus)}>{order.paymentStatus}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={orderTone(order.status)}>{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 font-bold text-ink">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => openOrder(order)}>
                        <FiEye aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Manage</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={orders.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? `Order ${active.orderNumber}` : ""}
        description={
          active
            ? `Placed ${formatDate(active.createdAt)} · ${active.address.fullName} · ${active.paymentMethod.replace("_", " ").toUpperCase()}`
            : undefined
        }
        icon={<FiShoppingBag className="h-4 w-4" />}
        maxWidth="xl"
        footer={
          active ? (
            <>
              <Link
                href={`/order-confirmation/${encodeURIComponent(active.orderNumber)}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                <span>Open Printable Receipt</span>
                <FiExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setActive(null)}>
                  Cancel
                </Button>
                <Button type="submit" form="order-modal-form" disabled={saving}>
                  {saving ? "Saving..." : "Save Order Changes"}
                </Button>
              </div>
            </>
          ) : undefined
        }
      >
        {active ? (
          <form id="order-modal-form" onSubmit={handleUpdate} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={orderTone(status)}>{status}</Badge>
                <Badge tone={paymentTone(paymentStatus)}>Payment: {paymentStatus}</Badge>
              </div>
              <p className="text-xs font-bold text-ink">
                Grand Total: {formatCurrency(active.total)}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-card border border-border bg-bg p-4 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                  Customer &amp; Shipping Address
                </p>
                <p className="font-semibold text-ink">{active.address.fullName}</p>
                <p className="text-ink-secondary">{active.address.street}</p>
                <p className="text-ink-secondary">
                  {active.address.postalCode} {active.address.city}, {active.address.country}
                </p>
                <p className="text-ink-muted">{active.customerEmail}</p>
                {active.address.phone ? (
                  <p className="text-ink-muted">{active.address.phone}</p>
                ) : null}
              </div>
              <div className="rounded-card border border-border bg-bg p-4 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                  Financial Breakdown
                </p>
                <div className="flex justify-between text-ink-secondary">
                  <span>Subtotal</span>
                  <span>{formatCurrency(active.subtotal)}</span>
                </div>
                {active.discount > 0 ? (
                  <div className="flex justify-between text-success">
                    <span>Discount ({active.promoCode})</span>
                    <span>-{formatCurrency(active.discount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-ink-secondary">
                  <span>Shipping ({active.shippingMethod})</span>
                  <span>{active.shipping === 0 ? "Free" : formatCurrency(active.shipping)}</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>VAT / Tax</span>
                  <span>{formatCurrency(active.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-1.5 font-bold text-ink">
                  <span>Total</span>
                  <span>{formatCurrency(active.total)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-card border border-border overflow-hidden">
              <div className="border-b border-border bg-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-ink-muted">
                Line Items ({active.items.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface/50 border-b border-border text-ink-muted">
                    <tr>
                      <th className="px-3 py-2 w-10">#</th>
                      <th className="px-3 py-2">Item</th>
                      <th className="px-3 py-2">SKU</th>
                      <th className="px-3 py-2">Unit</th>
                      <th className="px-3 py-2">Qty</th>
                      <th className="px-3 py-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {active.items.map((item, idx) => (
                      <tr key={`${item.productId}-${item.variantLabel ?? "d"}`}>
                        <td className="px-3 py-2.5 font-mono text-ink-muted">{idx + 1}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="relative h-9 w-11 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                              <Image
                                src={item.image || "/images/part-brakes.jpg"}
                                alt={item.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-ink">{item.name}</p>
                              {item.variantLabel ? (
                                <p className="text-[11px] text-ink-muted">{item.variantLabel}</p>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-ink-muted">{item.sku}</td>
                        <td className="px-3 py-2.5 text-ink-secondary">{formatCurrency(item.price)}</td>
                        <td className="px-3 py-2.5">{item.quantity}</td>
                        <td className="px-3 py-2.5 text-right font-semibold text-ink">
                          {formatCurrency(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-card border border-border bg-surface/40 p-4 space-y-4">
              <div className="border-b border-border pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-ink">
                  Fulfillment &amp; Payment Settlement
                </h4>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Fulfillment / Order Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderStatus)}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
                <Select
                  label="Payment Status"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
                <Input
                  label="Payment Reference / Transaction ID"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="CARD-XXXX / IBAN Ref"
                  hint="Record gateway receipt or bank transfer ID."
                />
                <Input
                  label="Estimated Delivery Date"
                  type="date"
                  value={estimatedDelivery}
                  onChange={(e) => setEstimatedDelivery(e.target.value)}
                />
              </div>
              <Textarea
                label="Internal Payment / Fulfillment Notes"
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Carrier tracking code, bank verification note, refund reason..."
              />
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
