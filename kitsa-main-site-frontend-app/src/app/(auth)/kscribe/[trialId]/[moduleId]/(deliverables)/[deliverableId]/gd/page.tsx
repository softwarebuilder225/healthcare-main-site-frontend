"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";

import { useGenerationJob } from "./_useGenerationJob";
import { AgentPanel } from "./AgentPanel";
import { QuestionsModal } from "./QuestionsModal";
import { DocumentsTable } from "./DocumentsTable";

export default function KScribeGeneralDocumentsPage() {
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const deliverableId = params.deliverableId as string;

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  useEffect(() => {
    getTrialDetail(Number(trialId))
      .then(setTrialDetails)
      .catch((err: any) => console.error(err?.message || "Failed to fetch trial detail"));
  }, [trialId]);

  const job = useGenerationJob(trialId, deliverableId);

  const trialLabel =
    trialDetails?.trial_display_id || trialDetails?.trial_id || trialId;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto flex gap-4 items-start">
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
          border={true}
        >
          <Breadcrumbs
            links={[
              { title: "KScribe", to: "/kscribe" },
              { title: `${trialLabel} (Deliverables)`, to: `/kscribe/${trialId}/${moduleId}` },
              { title: "Sections", to: `/kscribe/${trialId}/${moduleId}/${deliverableId}` },
              { title: "Generated Documents" },
            ]}
            heading="Generated Documents"
            subheading={`Documents generated for ${trialLabel} Protocol`}
          />

          <DocumentsTable
            generationStatus={job.generationStatus}
            showAgentPanel={job.showAgentPanel}
            onGenerateClick={() => setShowGenerateModal(true)}
          />
        </MainCard>
      </div>

      {/* Agent panel (sticky sidebar) */}
      {job.showAgentPanel && (
        <AgentPanel
          generationStatus={job.generationStatus}
          jobId={job.jobId}
          progressPct={job.progressPct}
          progressLabel={job.progressLabel}
          stages={job.stages}
          sectionStages={job.sectionStages}
          activityFeed={job.activityFeed}
          s3Key={job.s3Key}
          generationError={job.generationError}
          agentTimer={job.agentTimer}
          chatInput={job.chatInput}
          isDownloading={job.isDownloading}
          onClose={() => job.setShowAgentPanel(false)}
          onDownload={job.handleDownloadDocument}
          onTryAgain={job.handleForceStartGeneration}
          onChatChange={job.setChatInput}
          onChatSend={job.handleSendChatMessage}
        />
      )}

      {/* Awaiting-user questions modal */}
      {job.showQuestionsModal && (
        <QuestionsModal
          questions={job.awaitingQuestions}
          answers={job.questionAnswers}
          onChangeAnswer={(idx, val) => {
            const updated = [...job.questionAnswers];
            updated[idx] = val;
            job.setQuestionAnswers(updated);
          }}
          onCancel={() => job.setShowQuestionsModal(false)}
          onSubmit={job.handleSubmitAnswers}
        />
      )}

      {/* Generate / Regenerate confirmation */}
      <ConfirmModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onConfirm={() => {
          setShowGenerateModal(false);
          if (job.generationStatus === "complete" || job.generationStatus === "error") {
            job.handleForceStartGeneration();
          } else {
            job.handleStartGeneration();
          }
        }}
        title={
          job.generationStatus === "complete" || job.generationStatus === "error"
            ? "Regenerate Document"
            : "Generate New Document"
        }
        description={
          job.generationStatus === "complete" || job.generationStatus === "error" ? (
            <>
              This will cancel the current job and start a fresh generation for{" "}
              <b>{trialLabel}</b>. Any previously generated content will be replaced.
            </>
          ) : (
            <>
              This will start the AI-assisted document generation process for{" "}
              <b>{trialLabel}</b> Protocol. The agent will guide you through configuration
              options before generating.
            </>
          )
        }
        confirmText={job.isStartingGeneration ? "Starting…" : "Continue"}
        cancelText="Cancel"
      />
    </div>
  );
}
