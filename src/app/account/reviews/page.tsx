import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { AccountReviewsView } from "@/components/account/AccountReviewsView";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "View your submitted product reviews and rate parts from recent orders.",
};

export default function AccountReviewsPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Account", href: "/account" }, { label: "My Reviews" }]} />
      <AccountReviewsView />
    </div>
  );
}
