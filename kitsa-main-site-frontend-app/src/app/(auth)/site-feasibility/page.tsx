import React from "react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export default function SiteFeasibilityPage() {
  const breadcrumbLinks = [{ title: "Site Feasibility", to: "/site-feasibility" }];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} heading="Site Feasibility" />
      </MainCard>
    </div>
  );
}
