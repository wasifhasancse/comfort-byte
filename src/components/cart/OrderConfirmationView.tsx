"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { FiCheckCircle, FiFileText, FiPrinter } from "react-icons/fi";
import type { OrderRecord } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

export function OrderConfirmationView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
        if (!res.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = (await res.json()) as { order: OrderRecord };
        if (!cancelled) setOrder(data.order);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <EmptyState
        icon={<FiFileText className="h-6 w-6" />}
        title="Order not found"
        description={`We could not locate order reference "${orderId}". Double-check the number from your confirmation receipt.`}
        actionLabel="Return to Shop"
        actionHref="/shop"
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card surface="surface" padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <FiCheckCircle aria-hidden="true" className="h-7 w-7 text-success shrink-0 mt-0.5" />
          <div>
            <h1 className="page-title font-extrabold text-ink">Order Confirmed</h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Reference <strong className="font-mono text-ink">{order.orderNumber}</strong> · Placed{" "}
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <Badge tone="success">{order.status}</Badge>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <FiPrinter aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card padding="lg" className="lg:col-span-8 space-y-4">
          <h2 className="text-base font-bold text-ink">Ordered Parts</h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variantLabel ?? "default"}`}
                className="flex items-center gap-4 py-3.5"
              >
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-btn border border-border bg-surface">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-ink truncate">{item.name}</p>
                  <p className="text-xs text-ink-muted">
                    Qty {item.quantity}{item.variantLabel ? ` · ${item.variantLabel}` : ""}
                  </p>
                </div>
                <span className="text-sm font-bold text-ink">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-border pt-4 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-ink-secondary">
              <dt>Subtotal</dt>
              <dd className="text-ink">{formatCurrency(order.subtotal)}</dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-success">
                <dt>Discount ({order.promoCode})</dt>
                <dd>-{formatCurrency(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-secondary">
              <dt>Shipping</dt>
              <dd className="text-ink">{order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-bold text-ink">
              <dt>Total</dt>
              <dd className="text-brand">{formatCurrency(order.total)}</dd>
            </div>
          </dl>
        </Card>

        <Card padding="lg" className="lg:col-span-4 space-y-5 text-sm">
          <div>
            <h3 className="font-bold text-ink mb-1">Shipping To</h3>
            <p className="text-ink-secondary">{order.address.fullName}</p>
            <p className="text-ink-secondary">{order.address.street}</p>
            <p className="text-ink-secondary">
              {order.address.postalCode} {order.address.city}, {order.address.country}
            </p>
            <p className="text-ink-muted text-xs mt-1">{order.address.email}</p>
          </div>
          <div className="border-t border-border pt-4">
            <h3 className="font-bold text-ink mb-1">Estimated Delivery</h3>
            <p className="text-ink-secondary">{formatDate(order.estimatedDelivery)}</p>
            <p className="text-xs text-ink-muted capitalize">{order.shippingMethod} shipping</p>
          </div>
          <div className="border-t border-border pt-4 flex flex-col gap-2 no-print">
            <ButtonLink href="/account/orders" variant="secondary" fullWidth>
              View Order History
            </ButtonLink>
            <ButtonLink href="/shop" variant="outline" fullWidth>
              Continue Shopping
            </ButtonLink>
          </div>
        </Card>
      </div>
    </div>
  );
}
