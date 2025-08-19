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
    <div className="px-2 py-1 flex-1 font-roboto">
      {pageNotification && (
        <InlineMessage
          type={pageNotification.type}
          message={pageNotification.text}
          onClose={() => setPageNotification(null)}
        />
      )}
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <OrganizationManagementSection
          activeOrganization={activeOrganization}
          setPageNotification={setPageNotification}
        />
        <div className="my-6" />
        <UserManagementSection
          activeOrganization={activeOrganization}
          setPageNotification={setPageNotification}
        />
      </MainCard>
    </div>
  );
}
