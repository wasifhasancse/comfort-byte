import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Skeleton } from "@/components/ui/Skeleton";
import { OrderConfirmationView } from "@/components/cart/OrderConfirmationView";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description: "View your AI Automotive order receipt and delivery estimate.",
};

async function OrderConfirmationContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderConfirmationView orderId={orderId} />;
}

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Order Confirmation" }]} />
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <OrderConfirmationContent params={params} />
      </Suspense>
    </div>
  );
}
