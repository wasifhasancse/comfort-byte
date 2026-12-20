"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { AdminUserSummary, UserRole } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useStore } from "@/components/providers/StoreProvider";

export function AdminCustomersManager() {
  const { user: currentUser, notify } = useStore();
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items: AdminUserSummary[] };
        setUsers(data.items);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const changeRole = async (id: string, nextRole: UserRole) => {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error ?? "Failed to update role.", "error");
      return;
    }
    notify(`Role updated to ${nextRole}.`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title font-extrabold text-ink">Customers &amp; Users</h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Review registered accounts, lifetime spend, order count, and role assignments.
        </p>
      </div>

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} cols={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((u, idx) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                      {(page - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-xs text-ink-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink">{u.orderCount}</td>
                    <td className="px-4 py-3 text-xs font-bold text-ink">
                      {formatCurrency(u.totalSpent)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={u.role === "admin" ? "brand" : "neutral"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id === currentUser?.id ? (
                        <span className="text-[11px] text-ink-muted">Current session</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            void changeRole(u.id, u.role === "admin" ? "customer" : "admin")
                          }
                        >
                          {u.role === "admin" ? "Set Customer" : "Make Admin"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={users.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
