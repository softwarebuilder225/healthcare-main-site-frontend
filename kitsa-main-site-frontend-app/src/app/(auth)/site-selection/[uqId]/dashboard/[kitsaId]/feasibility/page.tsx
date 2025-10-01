"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { EnvironmentOutlined } from "@ant-design/icons";

export default function SiteSelectionDashboardPage() {
  const router = useRouter();
  const { kitsaId } = useParams();

  const [siteFeasibilityData, setSiteFeasibilityData] = useState<any>(null);

  useEffect(() => {
    if (!kitsaId) {
      router.push("/site-selection");
    } else {
      const siteData = localStorage.getItem(
        "site-feasibility-data",
      );
      setSiteFeasibilityData(siteData ? JSON.parse(siteData) : null);
    }
  }, [kitsaId, router]);

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: `Site Feasibility (${kitsaId})`,
    },
  ];

  const subheadingComponent = (
    <div className="flex items-center text-sm text-secondary">
      <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
      <span className="truncate">
        {siteFeasibilityData ? siteFeasibilityData.address : "Loading address..."}
      </span>
    </div>
  );

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={siteFeasibilityData ? siteFeasibilityData.name : "Loading..."}
          subheading={subheadingComponent}
        />

        {/* Page Content */}
        <div className="grid grid-cols-12 gap-6 mt-6">
          {/* Add New Activity Section - Future Implementation */}
          <div className="col-span-12 lg:col-span-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500">
              <h3 className="text-lg font-medium mb-2">Add New Activity</h3>
              <p className="text-sm">Upload Documents, Add Notes, etc.</p>
              <p className="text-xs mt-2 italic">Coming Soon</p>
            </div>
          </div>

          {/* Activity Details Section - Future Implementation */}
          <div className="col-span-12 lg:col-span-8">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500">
              <h3 className="text-lg font-medium mb-2">Activity Details</h3>
              <p className="text-sm">View and manage site activities</p>
              <p className="text-xs mt-2 italic">Coming Soon</p>
            </div>
          </div>
        </div>
      </MainCard>
    </div>
  );
}
