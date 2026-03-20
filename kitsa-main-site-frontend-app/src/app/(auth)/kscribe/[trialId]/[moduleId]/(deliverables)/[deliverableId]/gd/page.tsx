"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import { Icon } from "@iconify/react";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import Button from "@/components/ui/Button";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";

import { useGenerationJob } from "./_useGenerationJob";
import ChatBox from "@/components/ui/protocols/chat/ChatBox";
import { QuestionsModal } from "./QuestionsModal";
import { AddTemplateModal } from "./AddTemplateModal";
import { useGdDataHub } from "./useGdDataHub";
import { type HubRow, formatFileSize } from "../../../dh/types";

type GdTab = "documents" | "templates";

export default function KScribeGeneralDocumentsPage() {
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const deliverableId = params.deliverableId as string;

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showAddTemplateModal, setShowAddTemplateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<GdTab>("documents");
  const [generateAction, setGenerateAction] = useState<"generate_new" | "update_existing">("generate_new");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [selectedDocumentToUpdate, setSelectedDocumentToUpdate] = useState("");

  useEffect(() => {
    getTrialDetail(Number(trialId))
      .then(setTrialDetails)
      .catch((err: any) => console.error(err?.message || "Failed to fetch trial detail"));
  }, [trialId]);

  const job = useGenerationJob(trialId, deliverableId);

  const {
    docsRows,
    setDocsRows,
    templatesRows,
    setTemplatesRows,
    deliverableRows,
    tableLoading,
    availableTags,
    docsPagination,
    templatesPagination,
    showDocumentViewer,
    selectedDocument,
    handleOpenDocument,
    handleCloseDocumentViewer,
    handleTagsSave,
    handleNotesSave,
    handleAddTemplateSave,
  } = useGdDataHub({ trialId: Number(trialId), deliverableId: Number(deliverableId) });

  const trialLabel =
    trialDetails?.trial_display_id || trialDetails?.trial_id || trialId;

  // ---------------------------------------------------------------------------
  // Column factory — pass the correct row-setter so inline edits update the
  // right table without coupling column definitions to a specific tab.
  // ---------------------------------------------------------------------------
  const buildGdColumns = (
    setRows: React.Dispatch<React.SetStateAction<HubRow[]>>
  ) => [
      {
        label: "Title",
        accessor: "title",
        sortable: true,
        renderCell: (row: HubRow) => (
          <button
            type="button"
            className="text-sm text-[#1677ff] hover:underline font-medium"
            onClick={() => handleOpenDocument(row)}
          >
            {row.title}
          </button>
        ),
      },
      {
        label: "Category",
        accessor: "category",
        sortable: true,
        renderCell: (row: HubRow) => (
          <span className="text-sm text-gray-800">{row.category}</span>
        ),
      },
      {
        label: "Source",
        accessor: "source",
        sortable: true,
        renderCell: (row: HubRow) => (
          <span className="text-sm text-gray-800">{row.source || "—"}</span>
        ),
      },
      {
        label: "Tags",
        accessor: "tags",
        sortable: true,
        renderCell: (
          row: HubRow,
          _value: any,
          onEdit: (val: string[]) => void
        ) => (
          <TagCell
            row={row}
            api={async () => { }}
            buildPayload={(_r: any, tags: string[]) => ({ tags })}
            tagOptions={availableTags.map((t) => String(t.value))}
            onSave={(val: string[]) => {
              setRows((prev) =>
                prev.map((f) => (f.id === row.id ? { ...f, tags: val } : f))
              );
              onEdit(val);
              handleTagsSave(row, val, setRows);
            }}
            value={row.tags || []}
          />
        ),
      },
      {
        label: "Notes",
        accessor: "notes",
        sortable: true,
        editable: true,
        renderCell: (row: HubRow, value: any) => (
          <NoteCell
            row={row}
            value={value}
            api={async () => { }}
            buildPayload={(_r: any, notes: string) => ({ notes })}
            onSave={(val?: string) => {
              handleNotesSave(row, val || "", setRows);
            }}
          />
        ),
      },
      {
        label: "File Size",
        accessor: "file_size_bytes",
        sortable: false,
        renderCell: (row: HubRow) => (
          <span className="text-sm text-gray-600">
            {formatFileSize(row.file_size_bytes)}
          </span>
        ),
      },
    ];

  const docsColumns = buildGdColumns(setDocsRows);
  const templatesColumns = buildGdColumns(setTemplatesRows);

  const tabs: { key: GdTab; label: string; count: number }[] = [
    { key: "documents", label: "Documents", count: docsPagination.total },
    { key: "templates", label: "Templates", count: templatesPagination.total },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto lg:flex lg:gap-4 lg:items-start">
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
          // heading="Generated Documents"
          // subheading={`Documents generated for ${trialLabel} Protocol`}
          />

          {/* Tabs + action buttons */}
          <div className="flex flex-wrap items-center gap-y-2">
            <nav className="flex" aria-label="Tabs">
              {tabs.map((t) => {
                const isActive = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key)}
                    className={`whitespace-nowrap py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${isActive
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-[#212121] hover:text-gray-700 hover:border-gray-300"
                      }`}
                  >
                    {t.label}
                    {typeof t.count === "number" && (
                      <span
                        className={`ml-2 text-xs ${isActive ? "text-blue-500" : "text-gray-400"
                          }`}
                      >
                        ({t.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="flex items-center gap-2 ml-auto">
              <Button
                variant="secondary"
                title="+ Add Template"
                onClick={() => setShowAddTemplateModal(true)}
              />
              <Button
                variant="primary"
                title="+ Generate New"
                disabled={job.showAgentPanel}
                onClick={() => {
                  setGenerateAction("generate_new");
                  setSelectedTemplate("");
                  setSelectedDocumentToUpdate("");
                  setShowGenerateModal(true);
                }}
              />
            </div>
          </div>

          <section className="border border-gray-200 rounded-lg p-4 mt-4 overflow-x-auto">
            {activeTab === "documents" && (
              <Table
                id="gd-documents-table"
                columns={docsColumns}
                data={docsRows}
                loading={tableLoading}
                filters={[]}
                onFilterChange={() => { }}
                onApplyFilters={() => { }}
                onResetFilters={() => { }}
                onRemoveFilter={() => { }}
                isColumnVisibilityEnabled={false}
                pagination={docsPagination}
              />
            )}

            {activeTab === "templates" && (
              <Table
                id="gd-templates-table"
                columns={templatesColumns}
                data={templatesRows}
                loading={tableLoading}
                filters={[]}
                onFilterChange={() => { }}
                onApplyFilters={() => { }}
                onResetFilters={() => { }}
                onRemoveFilter={() => { }}
                isColumnVisibilityEnabled={false}
                pagination={templatesPagination}
              />
            )}
          </section>
        </MainCard>
      </div>

      {/* Agent panel (sticky sidebar) */}
      {job.showAgentPanel && (
        <>
          {/* Mobile backdrop */}
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => job.setShowAgentPanel(false)}
          />

          {/* Panel shell — handles positioning; ChatBox handles content */}
          <div className="fixed left-2 right-2 top-16 bottom-2 z-50 lg:sticky lg:top-4 lg:left-auto lg:right-auto lg:bottom-auto lg:z-auto lg:w-[380px] lg:shrink-0 lg:max-h-[calc(100vh-100px)] bg-white border border-gray-200 rounded-xl flex flex-col shadow-lg overflow-hidden">
            <ChatBox
              messages={job.messages}
              sending={job.chatSending}
              query={job.chatInput}
              setQuery={job.setChatInput}
              onSendMessage={job.handleSendChatMessage}
              onSubmit={(e) => { e.preventDefault(); job.handleSendChatMessage(); }}
              onClose={() => job.setShowAgentPanel(false)}
              generationMode={{
                status: job.generationStatus,
                jobId: job.jobId,
                stages: job.stages,
                sectionStages: job.sectionStages,
                messageHistory: job.messageHistory,
                s3Key: job.s3Key,
                generationError: job.generationError,
                agentTimer: job.agentTimer,
                progressPct: job.progressPct,
                progressLabel: job.progressLabel,
                isDownloading: job.isDownloading,
                onOpenQuestions: () => job.setShowQuestionsModal(true),
                onDownload: job.handleDownloadDocument,
                onTryAgain: job.handleTryAgain,
              }}
            />
          </div>
        </>
      )}

      {/* Awaiting-user questions modal */}
      {job.showQuestionsModal && (
        <QuestionsModal
          questions={job.awaitingQuestions}
          answers={job.questionAnswers}
          mode={job.questionMode}
          onChangeAnswer={(idx, val) => {
            const updated = [...job.questionAnswers];
            updated[idx] = val;
            job.setQuestionAnswers(updated);
          }}
          onCancel={() => job.setShowQuestionsModal(false)}
          onSubmit={job.handleSubmitAnswers}
        />
      )}

      {/* Add Template modal */}
      <AddTemplateModal
        isOpen={showAddTemplateModal}
        onClose={() => setShowAddTemplateModal(false)}
        onSave={handleAddTemplateSave}
      />

      {/* Generate Document modal */}
      <Modal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        title="Generate Document"
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="px-6 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-full hover:border-gray-400 transition-colors"
              onClick={() => setShowGenerateModal(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-6 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={
                job.isStartingGeneration ||
                (generateAction === "generate_new" && !selectedTemplate) ||
                (generateAction === "update_existing" && !selectedDocumentToUpdate)
              }
              onClick={() => {
                setShowGenerateModal(false);
                if (generateAction === "update_existing") {
                  job.handleEnterExistingGeneration(Number(selectedDocumentToUpdate));
                } else {
                  // generate_new
                  if (job.generationStatus === "complete" || job.generationStatus === "error") {
                    job.handleForceStartGenerationWithTemplate(Number(selectedTemplate));
                  } else {
                    job.handleStartGenerationWithTemplate(Number(selectedTemplate));
                  }
                }
              }}
            >
              {job.isStartingGeneration ? "Starting…" : "Continue"}
            </button>
          </div>
        }
      >
        <div className="px-6 py-5 space-y-5">
          <p className="text-sm text-gray-500 leading-relaxed">
            Configure your document generation for <b>{trialLabel}</b> Protocol. Select a
            template and choose whether to create a new document or update an existing one.
          </p>

          {/* Action toggle */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-900">Action</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGenerateAction("generate_new")}
                className={`flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-xl border-2 transition-colors ${generateAction === "generate_new"
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                  }`}
              >
                <span className="text-xl font-light leading-none">+</span>
                <span className="text-sm font-medium">Generate New</span>
              </button>
              <button
                type="button"
                onClick={() => setGenerateAction("update_existing")}
                className={`flex flex-col items-center justify-center gap-1.5 py-5 px-3 rounded-xl border-2 transition-colors ${generateAction === "update_existing"
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                  }`}
              >
                <Icon icon="bi:pencil" width="16" height="16" />
                <span className="text-sm font-medium">Update Existing</span>
              </button>
            </div>
          </div>

          {/* Template selector */}
          {generateAction === "generate_new" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-900">Template</p>
              <Select
                placeholder="Select a template..."
                options={templatesRows.map((row) => ({ label: row.title, value: String(row.id) }))}
                value={selectedTemplate ? { label: templatesRows.find((r) => String(r.id) === selectedTemplate)?.title ?? "", value: selectedTemplate } : null}
                onChange={(opt: any) => setSelectedTemplate(opt?.value ?? "")}
                isClearable
              />
            </div>
          )}

          {/* Document to update selector */}
          {generateAction === "update_existing" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-900">Document to Update</p>
              <Select
                placeholder="Select a document..."
                options={deliverableRows.map((row) => ({ label: row.title, value: String(row.id) }))}
                value={selectedDocumentToUpdate ? { label: deliverableRows.find((r) => String(r.id) === selectedDocumentToUpdate)?.title ?? "", value: selectedDocumentToUpdate } : null}
                onChange={(opt: any) => setSelectedDocumentToUpdate(opt?.value ?? "")}
                isClearable
              />
            </div>
          )}
        </div>
      </Modal>

      {/* Document Viewer modal */}
      <Modal
        isOpen={showDocumentViewer}
        onClose={handleCloseDocumentViewer}
        title="Document Viewer"
        size="xl"
        footer={
          <div className="flex justify-end">
            <Button
              variant="primary"
              title="Close"
              onClick={handleCloseDocumentViewer}
              className="px-6 py-2"
            />
          </div>
        }
      >
        <div className="px-6 py-6">
          {selectedDocument && (
            <DocumentViewer
              src={selectedDocument.src}
              fileName={selectedDocument.file_name}
              fileSizeBytes={selectedDocument.file_size_bytes}
              className="w-full"
              showPreview={true}
              compact={true}
              onDownload={() => {
                console.log(
                  `📄 [GD] Document downloaded: ${selectedDocument.file_name}`
                );
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
