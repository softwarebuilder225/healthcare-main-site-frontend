"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DeliverableDataHubPage({
  params,
}: {
  params: { trialId: number; moduleId: string; deliverableId: string };
}) {
  const router = useRouter();

  useEffect(() => {
    router.replace(
      `/kscribe/${params.trialId}/${params.moduleId}/data-hub?deliverableId=${params.deliverableId}`
    );
  }, [params.deliverableId, params.moduleId, params.trialId, router]);

  return null;
}
