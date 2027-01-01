"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiCheck,
  FiDollarSign,
  FiEdit3,
  FiHeart,
  FiLogOut,
  FiMapPin,
  FiMessageSquare,
  FiPackage,
  FiShoppingCart,
  FiStar,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import type { OrderRecord } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { AccountTabs } from "@/components/account/AccountTabs";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AccountDashboard() {
  const { user, authLoading, logout, wishlistCount, cartCount, vehicle, setVehicle } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [reviewCounts, setReviewCounts] = useState<{ pending: number; submitted: number }>({
    pending: 0,
    submitted: 0,
  });
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      setLoadingOrders(true);
      try {
        const [oRes, rRes] = await Promise.all([
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/account/reviews", { cache: "no-store" }),
        ]);
        if (oRes.ok && !cancelled) {
          const data = (await oRes.json()) as { orders?: OrderRecord[] };
          setOrders(data.orders ?? []);
        }
        if (rRes.ok && !cancelled) {
          const rData = (await rRes.json()) as {
            pending?: unknown[];
            submitted?: unknown[];
          };
          setReviewCounts({
            pending: Array.isArray(rData.pending) ? rData.pending.length : 0,
            submitted: Array.isArray(rData.submitted) ? rData.submitted.length : 0,
          });
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={<FiUser className="h-6 w-6" />}
        title="Sign in to view your account"
        description="Manage saved orders, edit your shipping address, track shipments, and keep your vehicle fitment saved."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/auth/login" pill>Sign In</ButtonLink>
          <ButtonLink href="/auth/register" variant="outline" pill>
            Create Account
          </ButtonLink>
        </div>
      </EmptyState>
    );
  }

  const totalSpent = orders.reduce(
    (sum, o) => sum + (o.status === "Cancelled" ? 0 : o.total),
    0
  );

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const hasAddress = Boolean(user.street || user.defaultCity || user.postalCode);
  const profileItems = [
    { label: "Full Name", done: Boolean(user.name) },
    { label: "Phone Number", done: Boolean(user.phone) },
    { label: "Street Address", done: Boolean(user.street) },
    { label: "City & Postcode", done: Boolean(user.defaultCity && user.postalCode) },
    { label: "Saved Vehicle", done: user.savedVehicles.length > 0 || Boolean(vehicle) },
  ];
  const completeness = Math.round(
    (profileItems.filter((item) => item.done).length / profileItems.length) * 100
  );

  return (
    <div className="space-y-6">
      <AccountTabs active="overview" pendingReviewsCount={reviewCounts.pending} />

      {/* Header Profile Card */}
      <Card
        padding="lg"
        className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4 min-w-0">
          <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-border bg-surface-dark text-xl font-extrabold tracking-tight text-ink-inverse">
            {initials || "DR"}
          </span>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-extrabold tracking-tight text-ink">
                {user.name}
              </h1>
              <Badge tone={user.role === "admin" ? "brand" : "neutral"}>{user.role}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
              <span>{user.email}</span>
              <span aria-hidden="true" className="text-border-strong">•</span>
              <span>Member since {formatDate(user.createdAt)}</span>
              {user.phone ? (
                <>
                  <span aria-hidden="true" className="text-border-strong">•</span>
                  <span>{user.phone}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user.role === "admin" ? (
            <ButtonLink href="/admin" variant="primary" size="sm" pill>
              Admin Dashboard
            </ButtonLink>
          ) : null}
          <ButtonLink href="/account/profile" variant="outline" size="sm" pill>
            <FiEdit3 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </ButtonLink>
          <Button variant="outline" size="sm" pill onClick={() => void logout()}>
            <FiLogOut aria-hidden="true" className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Link href="/account/orders" className="block group">
          <Card padding="md" className="flex items-start justify-between gap-3 h-full hover:border-border-strong transition-colors">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Orders Placed
              </p>
              {loadingOrders ? (
                <Skeleton className="mt-1.5 h-7 w-14 rounded-btn" />
              ) : (
                <p className="mt-1 truncate text-xl font-extrabold text-ink">{orders.length}</p>
              )}
              <p className="mt-0.5 text-[11px] text-ink-muted group-hover:text-brand transition-colors">
                View order history
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
              <FiPackage aria-hidden="true" className="h-4 w-4" />
            </span>
          </Card>
        </Link>
        <Card padding="md" className="flex items-start justify-between gap-3 h-full">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Total Spent
            </p>
            {loadingOrders ? (
              <Skeleton className="mt-1.5 h-7 w-24 rounded-btn" />
            ) : (
              <p className="mt-1 truncate text-xl font-extrabold text-ink">
                {formatCurrency(totalSpent)}
              </p>
            )}
            <p className="mt-0.5 text-[11px] text-ink-muted">Excludes cancelled</p>
          </div>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
            <FiDollarSign aria-hidden="true" className="h-4 w-4" />
          </span>
        </Card>
        <Link href="/wishlist" className="block group">
          <Card padding="md" className="flex items-start justify-between gap-3 h-full hover:border-border-strong transition-colors">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Saved in Wishlist
              </p>
              <p className="mt-1 truncate text-xl font-extrabold text-ink">{wishlistCount}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted group-hover:text-brand transition-colors">
                Open saved items
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
              <FiHeart aria-hidden="true" className="h-4 w-4" />
            </span>
          </Card>
        </Link>
        <Link href="/cart" className="block group">
          <Card padding="md" className="flex items-start justify-between gap-3 h-full hover:border-border-strong transition-colors">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Items in Cart
              </p>
              <p className="mt-1 truncate text-xl font-extrabold text-ink">{cartCount}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted group-hover:text-brand transition-colors">
                Proceed to cart
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
              <FiShoppingCart aria-hidden="true" className="h-4 w-4" />
            </span>
          </Card>
        </Link>
      </div>

      {/* Profile Completeness & Reviews Summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">Profile Completeness</h2>
            <Badge tone={completeness === 100 ? "success" : "warning"}>
              {completeness}% Complete
            </Badge>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {profileItems.map((item) => (
              <span
                key={item.label}
                className={
                  item.done
                    ? "inline-flex items-center gap-1 rounded-btn border border-success/25 bg-success-soft/50 px-2.5 py-1 text-[11px] font-medium text-success"
                    : "inline-flex items-center gap-1 rounded-btn border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted"
                }
              >
                {item.done ? <FiCheck aria-hidden="true" className="h-3 w-3" /> : null}
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <FiMessageSquare aria-hidden="true" className="h-5 w-5 text-brand mt-0.5 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-ink">Product Reviews</h2>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {reviewCounts.pending > 0
                    ? `${reviewCounts.pending} ordered part${reviewCounts.pending === 1 ? "" : "s"} waiting for your review.`
                    : `${reviewCounts.submitted} published review${reviewCounts.submitted === 1 ? "" : "s"} across your account.`}
                </p>
              </div>
            </div>
            {reviewCounts.pending > 0 ? (
              <Badge tone="warning">{reviewCounts.pending} Pending</Badge>
            ) : (
              <Badge tone="neutral">{reviewCounts.submitted} Posted</Badge>
            )}
          </div>
          <div>
            <ButtonLink href="/account/reviews" variant={reviewCounts.pending > 0 ? "primary" : "outline"} size="sm" pill>
              <FiStar aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{reviewCounts.pending > 0 ? "Write Reviews" : "View My Reviews"}</span>
            </ButtonLink>
          </div>
        </Card>
      </div>

      {/* Address & Garage Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card padding="lg" className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 border-b border-border pb-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <FiMapPin aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">Default Shipping Address</h2>
                <p className="text-xs text-ink-muted mt-0.5">Used to prefill checkout delivery details.</p>
              </div>
            </div>
            {hasAddress ? (
              <div className="text-sm text-ink-secondary leading-relaxed">
                <p className="font-medium text-ink">{user.name}</p>
                {user.street ? <p>{user.street}</p> : null}
                <p>
                  {[user.postalCode, user.defaultCity].filter(Boolean).join(" ")}
                  {user.country ? `, ${user.country}` : ""}
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                No shipping address saved yet. Add one to prefill checkout automatically.
              </p>
            )}
          </div>
          <div>
            <ButtonLink href="/account/profile" variant="outline" size="sm" pill>
              {hasAddress ? "Update Address" : "Add Address"}
            </ButtonLink>
          </div>
        </Card>

        <Card padding="lg" className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 border-b border-border pb-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border bg-surface text-brand">
                <FiTruck aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">Saved Garage Vehicle</h2>
                <p className="text-xs text-ink-muted mt-0.5">Quick fitment filtering across the catalog.</p>
              </div>
            </div>
            {vehicle ? (
              <p className="text-sm text-ink-secondary">
                Active filter:{" "}
                <strong className="text-ink">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </strong>
              </p>
            ) : user.savedVehicles.length > 0 ? (
              <p className="text-sm text-ink-secondary">
                {user.savedVehicles.length} vehicle{user.savedVehicles.length === 1 ? "" : "s"} saved in your account.
              </p>
            ) : (
              <p className="text-sm text-ink-muted">
                No vehicle saved yet. Store your car for quick fitment checks.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {vehicle ? (
              <>
                <ButtonLink
                  href={`/shop?make=${encodeURIComponent(vehicle.make)}&model=${encodeURIComponent(vehicle.model)}&year=${vehicle.year}`}
                  size="sm"
                  pill
                >
                  Shop Compatible Parts
                </ButtonLink>
                <Button variant="outline" size="sm" pill onClick={() => setVehicle(null)}>
                  Clear Active
                </Button>
              </>
            ) : (
              <ButtonLink href="/account/profile" size="sm" variant="secondary" pill>
                Manage Garage
              </ButtonLink>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-bold text-ink">Recent Orders</h2>
          <Link href="/account/orders" className="text-xs font-semibold text-brand hover:underline">
            View Full History
          </Link>
        </div>

        {loadingOrders ? (
          <TableSkeleton rows={3} cols={5} />
        ) : orders.length === 0 ? (
          <div className="p-5">
            <EmptyState
              compact
              icon={<FiPackage className="h-5 w-5" />}
              title="No orders yet"
              description={`Orders placed using ${user.email} will appear here automatically.`}
              actionLabel="Browse Parts"
              actionHref="/shop"
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                  <tr>
                    <th className="px-6 py-3 w-12">#</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders
                    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                    .map((order, idx) => (
                      <tr key={order.id} className="hover:bg-surface/40">
                        <td className="px-6 py-3.5 font-mono text-xs text-ink-muted">
                          {(page - 1) * PAGE_SIZE + idx + 1}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-ink">
                          {order.orderNumber}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge tone={order.status === "Delivered" ? "success" : "neutral"}>
                            {order.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge tone={order.paymentStatus === "Paid" ? "success" : "warning"}>
                            {order.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 font-bold text-ink">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
                            className="text-xs font-semibold text-brand hover:underline"
                          >
                            Receipt
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={orders.length}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
