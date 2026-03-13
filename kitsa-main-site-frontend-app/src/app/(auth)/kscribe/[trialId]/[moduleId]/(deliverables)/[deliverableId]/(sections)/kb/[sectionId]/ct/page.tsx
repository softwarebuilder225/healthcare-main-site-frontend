"use client";

import React, { useEffect, useState } from "react";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import Ctgov from "@/components/ui/protocols/knowledge-base/Ctgov";
import { myTrialsDetail } from "@/app/api/my-protocols";

// ===========================|| MY TRIAL - DELIVERABLE - SECTION - KNOWLEDGE BASE - ADD (CLINICALTRIALS.GOV ONLY) ||=========================== //

const MyTrialDeliverableSectionKnowledgeBaseAddClinicalTrials = ({
  params,
}: {
  params: {
    trialId: number;
    moduleId: number;
    deliverableId: number;
    sectionId: number;
  };
}) => {
  const { trialId, moduleId, deliverableId, sectionId } = params;
  const [trialDetails, setTrialDetails] = useState<any>(null);

  useEffect(() => {
    const fetchMyTrialsDetail = async () => {
      try {
        const responseData = await myTrialsDetail({
          trial_id: trialId,
        });
        setTrialDetails(responseData);
      } catch (err: any) {
        console.error(
          err?.message || "Failed to fetch protocol sponsor trial detail",
        );
      }
    };

    fetchMyTrialsDetail();
  }, [trialId]);

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title:
        trialDetails?.trial_id ||
        trialDetails?.trial_display_id ||
        trialId + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: "Sections",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    {
      title: "Knowledge Base",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}/${sectionId}/kb`,
    },
    {
      title: "Add – Clinicaltrials.gov",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <div className="space-y-6 mt-4">
          <Ctgov
            trial_id={trialId}
            module_id={moduleId}
            deliverable_id={deliverableId}
            section_id={sectionId}
          />
        </div>
      </MainCard>
    </div>
  );
};

export default MyTrialDeliverableSectionKnowledgeBaseAddClinicalTrials;

