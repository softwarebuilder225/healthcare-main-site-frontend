"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";
import { adminGetTrialDetail } from "@/app/api/kitsa-admin/manage/my-trials";
import { showErrorToast } from "@/components/ui/Toast";
import type { MyTrial } from "@/types/my-trials";
import ModulesTab from "./modules";
import AccessTab from "./access";
import WorkflowTab from "./workflow";

const tabs = [
  { label: "Components", index: 0 },
  { label: "Access", index: 1 },
  { label: "Workflow", index: 2 },
];

export default function ManageMyTrialTabsPage() {
  const params = useParams();
  const trialId = Array.isArray(params.trialId)
    ? params.trialId[0]
    : (params.trialId as string | undefined);
  const [value, setValue] = useState(0);
  const [moduleActions, setModuleActions] = useState<React.ReactNode>(null);
  const handleSetModuleActions = useCallback((node: React.ReactNode) => setModuleActions(node), []);
  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { trial_display_id?: string | number }) | null
  >(null);

  const handleTabChange = (index: number) => {
    setValue(index);
  };

  useEffect(() => {
    if (!trialId) return;
    adminGetTrialDetail(Number(trialId))
      .then((responseData: any) => {
        setTrialDetails({
          trial_id: responseData?.trial_display_id ?? "",
          trial_title: responseData?.trial_title ?? "",
          trial_display_id: responseData?.trial_display_id ?? "",
        });
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to fetch trial detail");
      });
  }, [trialId]);

  const breadcrumbTitle = useMemo(() => {
    if (!trialDetails) return trialId ? String(trialId) : "";
    return trialDetails.trial_title
      ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
      : trialDetails.trial_id || String(trialId);
  }, [trialDetails, trialId]);

  const breadcrumbLinks = [
    { title: "Kitsa Manage My Trials", to: "/kitsa-admin/manage-my-trials" },
    { title: trialDetails?.trial_id ?? (trialId ? String(trialId) : "") },
  ];
  return (
    <div className="flex-1 min-h-0">
      <div className="flex items-start justify-between gap-4">
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={breadcrumbTitle || undefined}
          subheading={"KScribe Design Studio"}
        />
      </div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <nav className="inline-flex max-w-full overflow-x-auto rounded-lg bg-gray-100 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.index}
              onClick={() => handleTabChange(tab.index)}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors duration-200 ${value === tab.index
                ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                : "text-gray-700 hover:text-gray-900"
                }`}
              {...a11yProps(tab.index)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </nav>
        {value === 0 && moduleActions}
      </div>

      <TabPanel value={value} index={0}>
        <ModulesTab setHeaderActions={handleSetModuleActions} />
      </TabPanel>
      <TabPanel value={value} index={1}>
        <AccessTab />
      </TabPanel>
      <TabPanel value={value} index={2}>
        <WorkflowTab />
      </TabPanel>
    </div>
  );
}
