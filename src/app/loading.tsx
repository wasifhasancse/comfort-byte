import React from "react";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="site-container py-10 space-y-6">
      <Skeleton className="h-8 w-56 rounded-btn" />
      <Skeleton className="h-64 w-full rounded-panel" />
      <ProductGridSkeleton count={4} cols="grid-cols-2 gap-4 md:grid-cols-4" />
    </div>
  );
}
