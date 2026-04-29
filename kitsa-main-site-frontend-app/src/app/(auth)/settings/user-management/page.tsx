"use client";
import React, { useState, useEffect } from "react";
import MainCard from "@/components/ui/MainCard";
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
    <div className="w-full">
      {pageNotification && (
        <InlineMessage
          type={pageNotification.type}
          message={pageNotification.text}
          onClose={() => setPageNotification(null)}
        />
      )}
      <MainCard className="p-6 mb-6" border={true} boxShadow={true}>
        <OrganizationManagementSection
          activeOrganization={activeOrganization}
          setPageNotification={setPageNotification}
        />
      </MainCard>
      <MainCard className="p-6" border={true} boxShadow={true}>
        <UserManagementSection
          activeOrganization={activeOrganization}
          setPageNotification={setPageNotification}
        />
      </MainCard>
    </div>
  );
}
