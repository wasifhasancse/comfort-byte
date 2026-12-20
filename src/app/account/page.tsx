import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { AccountDashboard } from "@/components/account/AccountDashboard";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your profile, saved garage vehicle, wishlist, and orders.",
};

export default function AccountPage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Account" }]} />
      <AccountDashboard />
    </div>
  );
}
