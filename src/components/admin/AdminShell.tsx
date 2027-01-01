"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiAward,
  FiBox,
  FiExternalLink,
  FiGrid,
  FiInbox,
  FiLogOut,
  FiMenu,
  FiSettings,
  FiShoppingBag,
  FiTag,
  FiTrendingUp,
  FiUsers,
  FiX,
} from "react-icons/fi";
import type { AdminDashboardStats, PublicUser } from "@/types";
import { cn } from "@/lib/format";
import { Logo } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

const ADMIN_NAV_GROUPS = [
  {
    label: "Workspace",
    items: [{ href: "/admin", label: "Overview", icon: FiTrendingUp }],
  },
  {
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: FiBox },
      { href: "/admin/categories", label: "Categories", icon: FiGrid },
      { href: "/admin/brands", label: "Brands", icon: FiAward },
      { href: "/admin/deals", label: "Promo Codes", icon: FiTag },
    ],
  },
  {
    label: "Sales & Operations",
    items: [
      { href: "/admin/orders", label: "Orders & Payments", icon: FiShoppingBag },
      { href: "/admin/customers", label: "Customers", icon: FiUsers },
      { href: "/admin/inquiries", label: "Inquiries & Reviews", icon: FiInbox },
      { href: "/admin/settings", label: "Store Settings", icon: FiSettings },
    ],
  },
];

const ADMIN_NAV = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, authLoading, setUser, logout, notify } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [navCounts, setNavCounts] = useState<{
    pendingPayments: number;
    lowStock: number;
    openInquiries: number;
  } | null>(null);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as AdminDashboardStats;
        if (!cancelled) {
          setNavCounts({
            pendingPayments: data.pendingPaymentsCount ?? 0,
            lowStock: data.lowStockCount ?? 0,
            openInquiries: data.openInquiries ?? 0,
          });
        }
      } catch {
        // Non-critical sidebar counter
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [user, pathname]);

  const activeNavItem =
    ADMIN_NAV.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    ) ?? ADMIN_NAV[0];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setLoginError(data.error ?? "Sign in failed.");
        return;
      }
      if (data.user.role !== "admin") {
        setLoginError("This account does not have administrator permissions.");
        return;
      }
      setUser(data.user);
      notify("Signed in to Admin Console.");
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface p-6">
        <div className="mx-auto max-w-[1600px] grid gap-6 lg:grid-cols-12">
          <Skeleton className="hidden lg:block lg:col-span-2 h-[80vh]" />
          <div className="lg:col-span-10 space-y-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="site-container py-14">
        <Card padding="lg" className="mx-auto max-w-md space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              AI Automotive Admin
            </p>
            <h1 className="text-2xl font-extrabold text-ink">Admin Sign In</h1>
            <p className="text-sm text-ink-secondary">
              Sign in with an administrator account to manage categories, products, orders, and payments.
            </p>
          </div>

          {user && user.role !== "admin" ? (
            <div className="rounded-btn border border-brand-border bg-brand-soft px-3.5 py-2.5 text-xs text-brand">
              Currently signed in as <strong>{user.email}</strong> (customer role). Sign out or enter admin credentials below.
            </div>
          ) : null}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aiautomotive.example"
            />
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
            {loginError ? (
              <p className="text-xs font-medium text-brand">{loginError}</p>
            ) : null}
            <Button type="submit" fullWidth size="lg" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In to Admin"}
            </Button>
          </form>

          <div className="rounded-card border border-border bg-surface p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-ink">Demo Admin Access</span>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@aiautomotive.example");
                  setPassword("Admin@2026!");
                  setLoginError(null);
                }}
                className="font-semibold text-brand hover:underline cursor-pointer"
              >
                Fill Form
              </button>
            </div>
            <p className="font-mono text-[11px] text-ink-secondary">
              admin@aiautomotive.example · Admin@2026!
            </p>
          </div>

          <p className="text-center text-xs text-ink-muted">
            <Link href="/" className="font-semibold text-ink hover:text-brand">
              Return to Storefront
            </Link>
          </p>
        </Card>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Logo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin sidebar"
          className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-btn border border-border text-ink cursor-pointer"
        >
          <FiX aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="custom-scrollbar flex-1 overflow-y-auto overscroll-contain p-3 space-y-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              const count =
                item.href === "/admin/orders"
                  ? navCounts?.pendingPayments ?? 0
                  : item.href === "/admin/products"
                    ? navCounts?.lowStock ?? 0
                    : item.href === "/admin/inquiries"
                      ? navCounts?.openInquiries ?? 0
                      : 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-btn border px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:outline-none",
                    active
                      ? "border-brand-border bg-brand-soft text-brand font-semibold"
                      : "border-transparent text-ink-secondary hover:bg-surface hover:text-ink"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count > 0 ? (
                    <Badge tone={item.href === "/admin/products" ? "brand" : "warning"}>
                      {count}
                    </Badge>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3 space-y-2.5 bg-surface/40">
        <Link
          href="/"
          className="flex items-center justify-between rounded-btn border border-border bg-bg px-3 py-2 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
        >
          <span>View Storefront</span>
          <FiExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-dark text-[11px] font-bold text-ink-inverse">
              {initials || "AD"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{user.name}</p>
              <p className="truncate text-[11px] text-ink-muted">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            aria-label="Sign out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-btn border border-border bg-bg text-ink-secondary hover:text-brand hover:border-brand transition-colors cursor-pointer shrink-0"
          >
            <FiLogOut aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-surface">
      <div className="flex w-full min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-bg sticky top-0 h-screen">
          {navContent}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-surface-dark/50"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative w-72 max-w-[85vw] bg-bg border-r border-border h-full">
              {navContent}
            </aside>
          </div>
        ) : null}

        {/* Main Content Area — Full Width */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-bg px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-btn border border-border text-ink cursor-pointer"
              >
                <FiMenu aria-hidden="true" className="h-4.5 w-4.5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  Admin Console / <span className="text-brand">{activeNavItem.label}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/account/profile"
                className="inline-flex items-center rounded-btn border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-border-strong"
              >
                My Profile
              </Link>
            </div>
          </header>

          <main className="flex-1 w-full p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-[1600px] mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
