import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { OrdersHistory } from "@/components/account/OrdersHistory";

export const metadata: Metadata = {
  title: "Order History",
  description: "Review all past and active AI Automotive orders.",
};

export default function AccountOrdersPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Account", href: "/account" }, { label: "Order History" }]} />
      <OrdersHistory />
    </div>
  );
}
