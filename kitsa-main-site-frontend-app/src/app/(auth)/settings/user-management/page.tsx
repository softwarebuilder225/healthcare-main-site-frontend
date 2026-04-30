"use client";
import React, { useState, useEffect } from "react";
import { InlineMessage } from "@/components/ui/InlineMessage";
import UserManagementSection from "./org-users";
import OrganizationManagementSection from "./org-settings";

export default function UserManagementPage() {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  // Notification state for page-level notifications
  const [pageNotification, setPageNotification] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Auto-dismiss page messages after 5 seconds
  useEffect(() => {
    if (pageNotification) {
      const timer = setTimeout(() => {
        setPageNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [pageNotification]);

  return (
    <div className="w-full flex flex-col gap-6">
      {pageNotification && (
        <InlineMessage
          type={pageNotification.type}
          message={pageNotification.text}
          onClose={() => setPageNotification(null)}
        />
      )}
      <OrganizationManagementSection
        activeOrganization={activeOrganization}
        setPageNotification={setPageNotification}
      />
      <UserManagementSection
        activeOrganization={activeOrganization}
        setPageNotification={setPageNotification}
      />
    </div>
  );
}
