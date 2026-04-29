"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Ctgov from "@/components/ui/protocols/knowledge-base/Ctgov";
import { myTrialsDetail } from "@/app/api/my-protocols";
import { getKScribeDeliverables } from "@/app/api/kscribe";

// ===========================|| MY TRIAL - DELIVERABLE - SECTION - KNOWLEDGE BASE - ADD (CLINICALTRIALS.GOV ONLY) ||=========================== //

const KBAddClinicalTrials = () => {
  const routeParams = useParams();
  const trialId = routeParams.trialId as string;
  const moduleId = routeParams.moduleId as string;
  const deliverableId = routeParams.deliverableId as string;

  const [trialDetails, setTrialDetails] = useState<any>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [trialResp, deliverablesResp] = await Promise.all([
          myTrialsDetail({ trial_id: Number(trialId) }),
          getKScribeDeliverables({
            trial_id: Number(trialId),
            module_id: Number(moduleId),
          }),
        ]);
        if (cancelled) return;
        setTrialDetails(trialResp);
        const deliverable =
          deliverablesResp?.deliverables.find(
            (d: any) => d.id === Number(deliverableId)
          ) || null;
        setCurrentDeliverable(deliverable);
      } catch (err: any) {
        if (!cancelled) {
          console.error(
            err?.message || "Failed to fetch protocol sponsor trial detail",
          );
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [trialId, moduleId, deliverableId]);

  const deliverableTitle =
    currentDeliverable?.deliverable_name || currentDeliverable?.name || "";

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title:
        trialDetails?.trial_display_id ||
        String(trialId),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: deliverableTitle || "",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    {
      title: "Knowledge Base",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}/kb`,
    },
    {
      title: "Clinicaltrials.gov",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader label="KScribe" title="Clinicaltrials.gov" />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >

        <div className="space-y-6 mt-4">
          <Ctgov
            trialId={Number(trialId)}
            moduleId={Number(moduleId)}
            deliverableId={Number(deliverableId)}
          />
        </div>
      </MainCard>
    </div>
  );
};

export default KBAddClinicalTrials;

