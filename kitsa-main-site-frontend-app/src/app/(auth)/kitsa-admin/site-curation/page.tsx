"use client";

import React, { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlusOutlined } from "@ant-design/icons";

import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import MainTab, { MainTabHandle } from "./main/MainTab";
import ApprovalTab from "./approval/ApprovalTab";

type TabKey = "main" | "approval";

const TAB_KEYS: TabKey[] = ["main", "approval"];

const isTabKey = (value: string | null): value is TabKey =>
  value !== null && (TAB_KEYS as string[]).includes(value);

export default function SiteCurationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "main";

  const mainTabRef = useRef<MainTabHandle>(null);

  const titleByTab: Record<TabKey, string> = {
    main: "Site Curation",
    approval: "Site Curation Approval",
  };

  const handleTabClick = (key: TabKey) => () => {
    const params = new URLSearchParams(searchParams.toString());
    if (key === "main") {
      params.delete("tab");
    } else {
      params.set("tab", key);
    }
    const query = params.toString();
    router.replace(query ? `?${query}` : "?", { scroll: false });
  };

  const headerActions =
    activeTab === "main" ? (
      <Button
        title="Add New Site"
        size="sm"
        startIcon={<PlusOutlined />}
        onClick={() => mainTabRef.current?.openCreateSite()}
        className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
      />
    ) : null;

  return (
    <>
      <PageHeader
        label="Site Curation Management"
        title={titleByTab[activeTab]}
        actions={headerActions}
        tabs={[
          { key: "main", label: "Main", onClick: handleTabClick("main") },
          {
            key: "approval",
            label: "Approval Requests",
            onClick: handleTabClick("approval"),
          },
        ]}
        activeTabKey={activeTab}
      />
      {activeTab === "main" && <MainTab ref={mainTabRef} />}
      {activeTab === "approval" && <ApprovalTab />}
    </>
  );
}
