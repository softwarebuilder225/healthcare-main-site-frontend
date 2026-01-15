"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { InlineMessage } from "@/components/ui/InlineMessage";
import Spin from "@/components/ui/Spin";
import UserManagementSection from "./org-users";
import OrganizationManagementSection from "./org-settings";
import { getOrgInfo } from "@/app/api/organization";
import { UserOrg } from "@/types/auth";

export default function UserManagementPage() {
  const params = useParams();
  const orgIdParam = params?.orgId as string | string[] | undefined;
  const orgId = Array.isArray(orgIdParam)
    ? Number(orgIdParam[0])
    : Number(orgIdParam);

  const [activeOrganization, setActiveOrganization] = useState<UserOrg | null>(
    null
  );
  const [isOrgLoading, setIsOrgLoading] = useState<boolean>(true);

  // Notification state for page-level notifications
  const [pageNotification, setPageNotification] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadOrgContext = async () => {
      setIsOrgLoading(true);

      if (!Number.isFinite(orgId) || orgId <= 0) {
        setPageNotification({
          type: "error",
          text: "Invalid organization id",
        });
        setIsOrgLoading(false);
        return;
      }

      try {
        if (typeof window === "undefined") return;

        const rawActive = localStorage.getItem("active-org");
        const rawAvailable = localStorage.getItem("available-orgs");

        const currentActiveOrg: UserOrg | null = rawActive
          ? JSON.parse(rawActive)
          : null;

        const availableOrgs: UserOrg[] = rawAvailable
          ? JSON.parse(rawAvailable)
          : [];

        const membershipOrg =
          availableOrgs.find((o) => Number(o?.id) === Number(orgId)) || null;

        // If the user is a kitsa admin, allow using their current role/user_id
        // even when they don't have an explicit membership record for the org.
        const roleSourceOrg: UserOrg | null =
          membershipOrg ||
          (currentActiveOrg?.org_uq_id === "kitsa" ? currentActiveOrg : null);

        const response = await getOrgInfo({ org_id: Number(orgId) });
        const orgData = response?.data;

        if (!orgData) {
          throw new Error(response?.message || "Failed to load organization");
        }

        const merged: UserOrg = {
          id: String(orgData.id ?? orgId),
          name: orgData.name,
          org_type: orgData.org_type,
          org_uq_id: orgData.org_uq_id,
          is_active: true,
          logo_url: orgData.logo_url ?? null,
          role: roleSourceOrg?.role || "viewer",
          user_id: roleSourceOrg?.user_id || 0,
          description: orgData.description ?? null,
          website: orgData.website ?? null,
          address:
            orgData.address ||
            ({
              address1: null,
              address2: null,
              city: null,
              state: null,
              postal_code: null,
              country: null,
            } as any),
          contact: {
            phone: orgData.phone ?? null,
            email: orgData.email ?? null,
          },
        };

        if (isMounted) {
          setActiveOrganization(merged);
        }
      } catch (err: any) {
        if (isMounted) {
          setActiveOrganization(null);
          setPageNotification({
            type: "error",
            text: err?.message || "Failed to load organization",
          });
        }
      } finally {
        if (isMounted) {
          setIsOrgLoading(false);
        }
      }
    };

    loadOrgContext();
    return () => {
      isMounted = false;
    };
  }, [orgId]);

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
      {isOrgLoading && (
        <div className="flex justify-center py-10">
          <Spin size="large" />
        </div>
      )}
      {!isOrgLoading && activeOrganization && (
        <>
          <OrganizationManagementSection
            activeOrganization={activeOrganization}
            setPageNotification={setPageNotification}
          />
          <div className="my-6" />
          <UserManagementSection
            activeOrganization={activeOrganization}
            setPageNotification={setPageNotification}
          />
        </>
      )}
    </div>
  );
}
