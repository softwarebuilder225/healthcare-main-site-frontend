"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

// project imports
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import { TabPanel, a11yProps } from "@/components/ui/TabPanel";

import ResearchAgent from "@/components/ui/protocols/knowledge-base/ResearchAgent";
import DataSources from "@/components/ui/protocols/knowledge-base/DataSources";
import Ctgov from "@/components/ui/protocols/knowledge-base/Ctgov";
import Spin from "@/components/ui/Spin";

// ===========================|| TRIALS - DETAIL ||=========================== //

const KnowledgeBaseAdd = () => {
  const params = useParams();
  const { protocolId } = params;

  const router = useRouter();
  const [loaded, setLoaded] = useState(true);
  const [value, setValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: "Section Dashboard",
      to: `/my-protocols/${protocolId}/section`,
    },
    {
      title: "Knowledge Base",
      to: `/my-protocols/${protocolId}/section/knowledge-base`,
    },
    {
      title: "Add",
    },
  ];

  if (!loaded) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <h2 className="text-lg font-medium text-[#212121]">
          Add background data to contextualize the model&#39;s response
        </h2>

        <div className="space-y-6">
          <div className="border-gray-200 mb-4">
            <nav className="flex space-x-8 overflow-x-auto">
              {[
                { label: "Research Agent", index: 0 },
                { label: "Data Sources", index: 1 },
                { label: "Clinicaltrials.gov", index: 2 },
              ].map((tab) => (
                <button
                  key={tab.index}
                  onClick={(e) => handleTabChange(e, tab.index)}
                  className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                    value === tab.index
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                  }`}
                  {...a11yProps(tab.index)}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <TabPanel value={value} index={0}>
            <ResearchAgent />
          </TabPanel>
          <TabPanel value={value} index={1}>
            <DataSources />
          </TabPanel>
          <TabPanel value={value} index={2}>
            <Ctgov />
          </TabPanel>
        </div>
      </MainCard>
    </div>
  );
};

export default KnowledgeBaseAdd;
