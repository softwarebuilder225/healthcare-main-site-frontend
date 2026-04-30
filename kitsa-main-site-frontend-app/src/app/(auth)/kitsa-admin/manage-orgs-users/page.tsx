"use client";

import React, { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlusOutlined } from "@ant-design/icons";

import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import OrganizationsTab, {
  OrganizationsTabHandle,
} from "./manage-orgs/OrganizationsTab";
import UsersTab, { UsersTabHandle } from "./manage-users/UsersTab";

type TabKey = "orgs" | "users";

const TAB_KEYS: TabKey[] = ["orgs", "users"];

const isTabKey = (value: string | null): value is TabKey =>
  value !== null && (TAB_KEYS as string[]).includes(value);

const readActiveOrg = (): { id?: string | number; role?: string } => {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem("active-org");
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

export default function ManageOrgsUsersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "orgs";

  const orgsTabRef = useRef<OrganizationsTabHandle>(null);
  const usersTabRef = useRef<UsersTabHandle>(null);

  const titleByTab: Record<TabKey, string> = {
    orgs: "Organization Management",
    users: "User Management",
  };

  const handleTabClick = (key: TabKey) => () => {
    const params = new URLSearchParams(searchParams.toString());
    if (key === "orgs") {
      params.delete("tab");
    } else {
      params.set("tab", key);
    }
    const query = params.toString();
    router.replace(query ? `?${query}` : "?", { scroll: false });
  };

  const activeOrg = readActiveOrg();
  const isAddDisabled =
    !["admin", "superadmin"].includes(activeOrg.role ?? "") || !activeOrg.id;

  const headerActions =
    activeTab === "orgs" ? (
      <Button
        title="New Organization"
        size="sm"
        startIcon={<PlusOutlined />}
        onClick={() => orgsTabRef.current?.openAddOrganization()}
        disabled={isAddDisabled}
        className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 disabled:opacity-50"
      />
    ) : (
      <Button
        title="New User"
        size="sm"
        startIcon={<PlusOutlined />}
        onClick={() => usersTabRef.current?.openAddUser()}
        disabled={isAddDisabled}
        className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 disabled:opacity-50"
      />
    );

  return (
    <>
      <PageHeader
        label="Organizations & Users"
        title={titleByTab[activeTab]}
        actions={headerActions}
        tabs={[
          {
            key: "orgs",
            label: "Organization Management",
            onClick: handleTabClick("orgs"),
          },
          {
            key: "users",
            label: "Users Management",
            onClick: handleTabClick("users"),
          },
        ]}
        activeTabKey={activeTab}
      />
      {activeTab === "orgs" && <OrganizationsTab ref={orgsTabRef} />}
      {activeTab === "users" && <UsersTab ref={usersTabRef} />}
    </>
  );
}
