import React from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { AccountProfileForm } from "@/components/account/AccountProfileForm";

export const metadata: Metadata = {
  title: "Profile & Address",
  description: "Update your personal details, default shipping address, and saved garage vehicles.",
};

export default function AccountProfilePage() {
  return (
    <div className="site-container pb-12 space-y-6">
      <Breadcrumb items={[{ label: "Account", href: "/account" }, { label: "Profile & Address" }]} />
      <AccountProfileForm />
    </div>
  );
}
