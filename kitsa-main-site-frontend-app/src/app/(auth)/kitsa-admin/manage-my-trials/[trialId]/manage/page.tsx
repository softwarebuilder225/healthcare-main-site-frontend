"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";

const tabs = [
  { label: "Modules", index: 0 },
  { label: "Access Control", index: 1 },
];

export default function ManageMyTrialTabsPage() {
  const router = useRouter();
  const [value, setValue] = useState(0);

  const handleTabChange = (index: number) => {
    setValue(index);
  };

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Manage My Trial
          </h1>
          <p className="text-sm text-gray-500">
            Configure modules and access control for this trial.
          </p>
        </div>
        <Button
          title="Back"
          variant="tertiary"
          startIcon={<ArrowLeftOutlined />}
          onClick={() => router.push("/kitsa-admin/manage-my-trials")}
        />
      </div>
      <div className="mb-4 border-b border-gray-200">
        <nav className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.index}
              onClick={() => handleTabChange(tab.index)}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${value === tab.index
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                }`}
              {...a11yProps(tab.index)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <TabPanel value={value} index={0}>
        <div className="text-sm text-gray-500">No data available yet.</div>
      </TabPanel>
      <TabPanel value={value} index={1}>
        <div className="text-sm text-gray-500">No data available yet.</div>
      </TabPanel>
    </div>
  );
}
