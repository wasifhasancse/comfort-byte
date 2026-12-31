"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FiCheckCircle, FiLock, FiMail, FiMapPin, FiPhone, FiPrinter } from "react-icons/fi";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/types";
import { STORE_INFO } from "@/lib/catalog";
import { STORE_BANK_DETAILS } from "@/lib/validation";
import { formatCurrency, formatDate } from "@/lib/format";
import { Logo } from "@/components/layout/Logo";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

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

function formatPaymentMethod(method: OrderRecord["paymentMethod"]): string {
  if (method === "bank_transfer") return "Bank Transfer";
  if (method === "cod") return "Cash on Delivery";
  return "Debit / Credit Card";
}

export function OrderConfirmationView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresVerify, setRequiresVerify] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string>("");

  useEffect(() => {
    const t = window.setTimeout(() => {
      setGeneratedAt(formatDateTime(new Date().toISOString()));
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setRequiresVerify(true);
          return;
        }
        const data = (await res.json()) as { order: OrderRecord };
        if (!cancelled) setOrder(data.order);
      } catch {
        if (!cancelled) setRequiresVerify(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyEmail.trim().toLowerCase();
    if (!cleaned) return;
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}?email=${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setVerifyError("No matching order found for that reference and email.");
        return;
      }
      const data = (await res.json()) as { order: OrderRecord };
      setOrder(data.order);
      setRequiresVerify(false);
    } catch {
      setVerifyError("Network error. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (requiresVerify || !order) {
    return (
      <Card padding="lg" className="mx-auto max-w-md space-y-5 text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface text-ink-muted">
          <FiLock aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-ink">Verify Order Access</h1>
          <p className="text-xs leading-relaxed text-ink-secondary">
            To protect customer privacy, enter the email address used for order{" "}
            <strong className="font-mono text-ink">{orderId}</strong>, or sign in to the account
            that placed it.
          </p>
        </div>
        <form onSubmit={handleVerify} className="space-y-3 text-left">
          <Input
            label="Order Email Address"
            type="email"
            required
            value={verifyEmail}
            onChange={(e) => setVerifyEmail(e.target.value)}
            placeholder="you@example.com"
          />
          {verifyError ? (
            <p className="text-xs text-brand">{verifyError}</p>
          ) : null}
          <Button type="submit" fullWidth pill disabled={verifying}>
            {verifying ? "Checking..." : "View Receipt"}
          </Button>
        </form>
        <div className="flex flex-wrap justify-center gap-2 border-t border-border pt-4">
          <ButtonLink href="/auth/login" variant="outline" size="sm" pill>
            Sign In
          </ButtonLink>
          <ButtonLink href="/shop" variant="ghost" size="sm" pill>
            Return to Shop
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Screen confirmation banner */}
      <div className="flex flex-col gap-4 rounded-panel border border-border bg-success-soft/50 p-5 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="flex items-start gap-3">
          <FiCheckCircle aria-hidden="true" className="h-6 w-6 text-success shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-extrabold text-ink">Order Confirmed</h1>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Thank you for shopping with {STORE_INFO.name}. Your receipt for{" "}
              <strong className="font-mono text-ink">{order.orderNumber}</strong> is ready below.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" pill onClick={() => window.print()}>
            <FiPrinter aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </Button>
          <ButtonLink href="/account/orders" variant="secondary" size="sm" pill>
            Order History
          </ButtonLink>
        </div>
      </div>

      {/* Printable Receipt Document */}
      <article className="mx-auto w-full max-w-4xl overflow-hidden rounded-panel border border-border bg-bg">
        {/* Receipt Top Accent Bar */}
        <div className="h-1.5 w-full bg-brand" aria-hidden="true" />

        {/* Receipt Header: Brand + Business Address + Document Meta */}
        <div className="flex flex-col gap-6 border-b border-border p-6 sm:p-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <Logo />
            <div className="space-y-1 text-xs text-ink-secondary">
              <p className="flex items-start gap-2">
                <FiMapPin aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0 mt-0.5" />
                <span>{STORE_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <FiPhone aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                <span>{STORE_INFO.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <FiMail aria-hidden="true" className="h-3.5 w-3.5 text-brand shrink-0" />
                <span>{STORE_INFO.email}</span>
              </p>
            </div>
          </div>

          <div className="space-y-2 md:text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-brand">
              Order Receipt
            </p>
            <p className="font-mono text-xl font-extrabold text-ink">
              {order.orderNumber}
            </p>
            <div className="space-y-0.5 text-xs text-ink-secondary">
              <p>
                <span className="text-ink-muted">Order Placed:</span>{" "}
                <span className="font-medium text-ink">{formatDateTime(order.createdAt)}</span>
              </p>
              <p>
                <span className="text-ink-muted">Receipt Date:</span>{" "}
                <span className="font-medium text-ink">{generatedAt || formatDate(order.createdAt)}</span>
              </p>
              <p>
                <span className="text-ink-muted">Est. Delivery:</span>{" "}
                <span className="font-medium text-ink">{formatDate(order.estimatedDelivery)}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Status Strip */}
        <div className="grid grid-cols-2 gap-4 border-b border-border bg-surface px-6 py-4 text-xs sm:grid-cols-4 sm:px-8">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Order Status</p>
            <Badge tone={orderTone(order.status)}>{order.status}</Badge>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Payment Status</p>
            <Badge tone={paymentTone(order.paymentStatus)}>{order.paymentStatus}</Badge>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Payment Method</p>
            <p className="font-semibold text-ink">{formatPaymentMethod(order.paymentMethod)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-ink-muted">Delivery Method</p>
            <p className="font-semibold capitalize text-ink">{order.shippingMethod} Shipping</p>
          </div>
        </div>

        {/* Customer & Shipping Information */}
        <div className="grid grid-cols-1 gap-6 border-b border-border p-6 sm:grid-cols-2 sm:px-8">
          <div className="space-y-1.5 text-xs">
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
              Ship To
            </h2>
            <p className="text-sm font-bold text-ink">{order.address.fullName}</p>
            <p className="text-ink-secondary">{order.address.street}</p>
            <p className="text-ink-secondary">
              {order.address.city}, {order.address.postalCode}
            </p>
            <p className="text-ink-secondary">{order.address.country}</p>
          </div>
          <div className="space-y-1.5 text-xs">
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
              Customer &amp; Reference
            </h2>
            <p className="text-ink-secondary">
              <span className="text-ink-muted">Email:</span>{" "}
              <span className="font-medium text-ink">{order.customerEmail}</span>
            </p>
            {order.address.phone ? (
              <p className="text-ink-secondary">
                <span className="text-ink-muted">Phone:</span>{" "}
                <span className="font-medium text-ink">{order.address.phone}</span>
              </p>
            ) : null}
            {order.paymentReference ? (
              <p className="text-ink-secondary">
                <span className="text-ink-muted">Payment Ref:</span>{" "}
                <span className="font-mono font-medium text-ink">{order.paymentReference}</span>
              </p>
            ) : null}
            {order.promoCode ? (
              <p className="text-ink-secondary">
                <span className="text-ink-muted">Promo Applied:</span>{" "}
                <span className="font-mono font-semibold text-success">{order.promoCode}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="p-6 sm:px-8 space-y-6">
          <div className="overflow-x-auto rounded-card border border-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface text-ink-muted">
                <tr>
                  <th className="w-10 px-4 py-3">#</th>
                  <th className="px-4 py-3">Item Description</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3 text-right">Unit Price</th>
                  <th className="px-4 py-3 text-center">Qty</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item, idx) => (
                  <tr key={`${item.productId}-${item.variantLabel ?? "default"}`}>
                    <td className="px-4 py-3 font-mono text-ink-muted">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                          <Image
                            src={item.image || "/images/part-brakes.jpg"}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{item.name}</p>
                          {item.variantLabel ? (
                            <p className="text-[11px] text-ink-muted">{item.variantLabel}</p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{item.sku}</td>
                    <td className="px-4 py-3 text-right text-ink-secondary">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-ink">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm space-y-3">
              {order.paymentMethod === "bank_transfer" && order.paymentStatus === "Pending" ? (
                <div className="space-y-1.5 rounded-card border border-brand-border bg-brand-soft/40 p-4 text-[11px] leading-relaxed text-ink">
                  <p className="font-bold text-brand">Bank Transfer Instructions</p>
                  <p>
                    Account: <strong>{STORE_BANK_DETAILS.accountName}</strong> ({STORE_BANK_DETAILS.bankName})
                  </p>
                  <p className="font-mono">
                    Sort Code: {STORE_BANK_DETAILS.sortCode} · Acc: {STORE_BANK_DETAILS.accountNumber}
                  </p>
                  <p className="font-mono">IBAN: {STORE_BANK_DETAILS.iban}</p>
                  <p className="text-ink-secondary">
                    Use reference <strong className="font-mono text-ink">{order.paymentReference ?? order.orderNumber}</strong> when sending {formatCurrency(order.total)}.
                  </p>
                </div>
              ) : null}
              <div className="space-y-1.5 rounded-card border border-border bg-surface p-4 text-[11px] leading-relaxed text-ink-secondary">
                <p className="font-bold text-ink">Warranty &amp; Returns</p>
                <p>
                  All genuine auto parts carry manufacturer warranty coverage. Unused items may be
                  returned in original packaging within 30 days using order reference{" "}
                  <span className="font-mono font-semibold text-ink">{order.orderNumber}</span>.
                </p>
              </div>
            </div>

            <dl className="w-full max-w-xs space-y-2 text-xs md:ml-auto">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd className="font-medium text-ink">{formatCurrency(order.subtotal)}</dd>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between text-success">
                  <dt>Discount {order.promoCode ? `(${order.promoCode})` : ""}</dt>
                  <dd className="font-medium">-{formatCurrency(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-secondary">
                <dt>Shipping ({order.shippingMethod})</dt>
                <dd className="font-medium text-ink">
                  {order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}
                </dd>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <dt>VAT / Tax</dt>
                <dd className="font-medium text-ink">{formatCurrency(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-border-strong pt-2.5 text-sm font-extrabold text-ink">
                <dt>Grand Total</dt>
                <dd className="text-brand">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Receipt Footer */}
        <div className="flex flex-col gap-2 border-t border-border bg-surface px-6 py-4 text-[11px] text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            {STORE_INFO.name} — {STORE_INFO.hours}
          </p>
          <p>Need help with this order? Email {STORE_INFO.email}</p>
        </div>
      </article>

      {/* Post-receipt actions */}
      <div className="flex flex-wrap justify-center gap-3 no-print">
        <ButtonLink href="/account/reviews" variant="outline" pill>
          Review Purchased Parts
        </ButtonLink>
        <ButtonLink href="/shop" pill>
          Continue Shopping
        </ButtonLink>
      </div>
    </div>
  );
}
