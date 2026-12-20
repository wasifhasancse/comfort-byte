import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { Skeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Manage AI Automotive categories, products, orders, payments, and settings.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="site-container py-10">
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
