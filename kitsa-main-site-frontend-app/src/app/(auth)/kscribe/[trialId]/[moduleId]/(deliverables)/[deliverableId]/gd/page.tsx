"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CloseOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { FilterField } from "@/types";

type GDDocument = {
  id: number;
  document_title: string;
  status: string;
  in_kb?: boolean;
};

const MOCK_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "in_review", label: "In Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const MOCK_DOCUMENTS: GDDocument[] = [
  { id: 1, document_title: "Informed Consent Form", status: "approved", in_kb: true },
  { id: 2, document_title: "Protocol Synopsis", status: "in_review", in_kb: false },
  { id: 3, document_title: "Statistical Analysis Plan", status: "draft", in_kb: false },
  { id: 4, document_title: "Investigator Brochure", status: "approved", in_kb: true },
  { id: 5, document_title: "Site Initiation Visit Report", status: "in_review", in_kb: false },
];

type StepStatus = "completed" | "in_progress" | "pending";
type ExecutionStep = { label: string; status: StepStatus; logs: string[]; subtitle?: string };

const STEP_DEFINITIONS: { label: string; logs: string[]; subtitle?: string }[] = [
  {
    label: "Load trial context & parse protocol metadata",
    logs: [
      "→ Trial context loaded — 847 data points extracted",
    ],
  },
  {
    label: "Scan knowledge base for relevant references",
    logs: [
      "→ Querying knowledge base index...",
      "→ Found 14 publications referencing CCR8 in oncology",
    ],
  },
  {
    label: "Identify regulatory framework & requirements",
    logs: [],
  },
  {
    label: "Confirm document type with user",
    logs: [],
    subtitle: "→ Protocol Synopsis",
  },
  {
    label: "Build document outline from ICH M11 template",
    logs: [
      "→ Loading ICH M11 Clinical Trial Protocol template...",
      "→ Section 1: Title Page & Protocol Summary",
      "→ Section 2: Introduction & Study Rationale",
      "→ Section 3: Trial Objectives & Endpoints",
      "→ Section 4: Study Design & Description",
      "→ Section 5: Study Population & Eligibility",
      "→ Section 6: Study Intervention & Treatments",
      "→ Section 7: Discontinuation & Withdrawal",
      "→ Section 8: Study Assessments & Procedures",
      "→ Section 9: Statistical Considerations",
      "→ Section 10: Safety Reporting",
      "→ Section 11: Regulatory & Ethical Considerations",
      "→ Section 12: References & Appendices",
      "✓ Outline built — 12 sections, 54 subsections, 89 content blocks",
    ],
  },
  { label: "Map endpoints & study design to outline", logs: [] },
  { label: "Draft protocol sections content", logs: [] },
  { label: "Generate statistical considerations", logs: [] },
  { label: "Draft safety monitoring & adverse events", logs: [] },
  { label: "Compile references & appendices", logs: [] },
  { label: "Run regulatory compliance validation", logs: [] },
  {
    label: "Confirm final review",
    logs: [],
    subtitle: "→ Finalize & Save",
  },
  { label: "Format, paginate & finalize document", logs: [] },
];

const STEP_LABELS = STEP_DEFINITIONS.map((s) => s.label);

const FILTERS_STORAGE_KEY = "kscribe-trial-sections-gd-table-filters";

const defaultFilters: FilterField[] = [
  {
    key: "search",
    label: "Search Term",
    chipLabel: "Search Term",
    type: "text" as const,
    value: "",
  },
  {
    key: "status",
    label: "Status",
    chipLabel: "Status",
    type: "autocomplete" as const,
    value: [],
    options: MOCK_STATUS_OPTIONS,
  },
];

export default function KScribeGeneralDocumentsPage() {
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const deliverableId = params.deliverableId as string;

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
  const [data, setData] = useState<GDDocument[]>(MOCK_DOCUMENTS);
  const [rowToDelete, setRowToDelete] = useState<GDDocument | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [kbSavingIds, setKbSavingIds] = useState<Set<number>>(new Set());
  const [rowToRemoveFromKB, setRowToRemoveFromKB] = useState<GDDocument | null>(null);
  const [showKBRemoveModal, setShowKBRemoveModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showAgentPanel, setShowAgentPanel] = useState(false);
  const [agentSteps, setAgentSteps] = useState<ExecutionStep[]>([]);
  const [agentTimer, setAgentTimer] = useState(0);
  const [agentDone, setAgentDone] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  const formatAgentTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  useEffect(() => {
    if (!showAgentPanel) {
      setAgentTimer(0);
      setAgentDone(false);
      setExpandedSteps(new Set());
      return;
    }
    setAgentDone(false);
    setExpandedSteps(new Set());
    setAgentSteps(
      STEP_DEFINITIONS.map((def, i) => ({
        label: def.label,
        status: (i === 0 ? "in_progress" : "pending") as StepStatus,
        logs: [],
        subtitle: def.subtitle,
      }))
    );
    setAgentTimer(0);
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    let cursor = 0;
    // Each step: after a delay, mark as completed, add logs, start next
    const STEP_DELAY = 900; // ms between steps
    STEP_DEFINITIONS.forEach((def, i) => {
      const completeAt = (i + 1) * STEP_DELAY;
      timeouts.push(
        setTimeout(() => {
          setAgentSteps((prev) =>
            prev.map((s, idx) => {
              if (idx === i)
                return { ...s, status: "completed" as StepStatus, logs: def.logs };
              if (idx === i + 1 && i + 1 < STEP_DEFINITIONS.length)
                return { ...s, status: "in_progress" as StepStatus };
              return s;
            })
          );
          // Auto-expand steps that have logs or subtitle
          if (def.logs.length > 0 || def.subtitle) {
            setExpandedSteps((prev) => new Set(prev).add(i));
          }
          cursor = i + 1;
          if (i === STEP_DEFINITIONS.length - 1) {
            setAgentDone(true);
          }
        }, completeAt)
      );
    });
    const interval = setInterval(() => setAgentTimer((t) => t + 1), 1000);
    return () => {
      timeouts.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, [showAgentPanel]);

  useEffect(() => {
    const fetchTrialDetail = async () => {
      try {
        const responseData = await getTrialDetail(Number(trialId));
        setTrialDetails(responseData);
      } catch (err: any) {
        console.error(err?.message || "Failed to fetch trial detail");
      }
    };
    fetchTrialDetail();
  }, [trialId]);

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: MOCK_DOCUMENTS.length,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const columns = [
    {
      label: "Document",
      accessor: "document_title",
      sortable: true,
      renderCell: (row: GDDocument) => (
        <div className="flex items-center gap-2">
          <Icon icon="mdi:file-document-outline" color="#1890ff" width="18" height="18" />
          <span className="font-medium">{row.document_title}</span>
        </div>
      ),
    },
    {
      label: "Status",
      accessor: "status",
      sortable: true,
      renderCell: (row: GDDocument) => (
        <StatusCell
          row={row}
          readonly={true}
          availableStatus={MOCK_STATUS_OPTIONS}
          defaultValue={row.status || "Draft"}
        />
      ),
      width: "140px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: GDDocument) => (
        <ActionCell
          buttons={[
            {
              icon: (
                <Icon icon="mdi:eye-outline" color="#1890ff" width="16" height="16" />
              ),
              onClick: () => { },
              ariaLabel: "view-document",
              title: "View",
            },
            {
              icon: (
                <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />
              ),
              onClick: () => { },
              ariaLabel: "edit-document",
              title: "Edit",
            },
            {
              icon: <DeleteOutlined className="text-[#EF4444]" />,
              onClick: () => {
                setRowToDelete(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "delete-document",
              title: "Delete",
            },
          ]}
        />
      ),
      width: "140px",
    },
    {
      label: "Data Hub",
      accessor: "data_hub",
      renderCell: (row: GDDocument) => {
        const isInKB = row.in_kb ?? false;
        const isSaving = kbSavingIds.has(row.id);
        return (
          <ActionCell
            buttons={[
              {
                icon: null,
                onClick: () => { },
                ariaLabel: "toggle-knowledge-base",
                render: (
                  <div
                    title={isInKB ? "Added to Knowledge Base" : "Add to Knowledge Base"}
                    className="flex items-center gap-1"
                  >
                    <ToggleSwitch
                      checked={isInKB}
                      disabled={isSaving}
                      onChange={() => {
                        if (isInKB) {
                          setRowToRemoveFromKB(row);
                          setShowKBRemoveModal(true);
                        } else {
                          setKbSavingIds((prev) => new Set(prev).add(row.id));
                          setTimeout(() => {
                            setData((prev) =>
                              prev.map((r) => r.id === row.id ? { ...r, in_kb: true } : r)
                            );
                            setKbSavingIds((prev) => {
                              const s = new Set(prev);
                              s.delete(row.id);
                              return s;
                            });
                          }, 500);
                        }
                      }}
                      className="h-4 w-8"
                    />
                    {isSaving && (
                      <span className="animate-spin text-[#1677ff] text-xs">
                        <Icon icon="mdi:loading" width="14" height="14" />
                      </span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        );
      },
      width: "140px",
    },
  ];

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = () => { };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value:
              f.type === "checkbox" ||
                f.type === "select" ||
                f.type === "autocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: `${trialDetails?.trial_id || trialDetails?.trial_display_id || trialId} (Deliverables)`,
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: "Sections",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Generated Documents" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto flex gap-4 items-start">
      <div className="flex-1 min-w-0">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} heading="Generated Documents" subheading={`Documents generated for ${trialDetails?.trial_display_id || trialDetails?.trial_id || trialId} Protocol`} />
        <Table
          id={"kscribe-trial-sections-gd-table"}
          columns={columns}
          data={data}
          loading={false}
          pagination={pagination}
          filters={filters}
          buttons={[
            {
              type: "Button",
              icon: <PlusOutlined />,
              title: "Generate New",
              variant: "primary",
              disabled: showAgentPanel,
              onClick: () => setShowGenerateModal(true),
            },
          ]}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          isColumnVisibilityEnabled={false}
        />
      </MainCard>
      </div>

      {showAgentPanel && (
        <div
          className="w-[380px] shrink-0 bg-white border border-gray-200 rounded-xl flex flex-col shadow-lg overflow-hidden"
          style={{ position: "sticky", top: "16px", maxHeight: "calc(100vh - 100px)" }}
        >
          {/* Progress bar */}
          <div
            className="h-0.5 bg-blue-500 transition-all duration-500"
            style={{
              width: `${Math.round(
                (agentSteps.filter((s) => s.status === "completed").length / STEP_LABELS.length) * 100
              )}%`,
            }}
          />
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Icon icon="ph:robot-light" color="#1677ff" width="18" height="18" />
              <span className="font-semibold text-gray-900 text-sm">KScribe Agent</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                agentDone
                  ? "bg-green-100 text-green-600"
                  : "bg-blue-100 text-blue-600"
              }`}>
                {agentDone ? "Done" : "Working"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-xs font-mono tabular-nums">
                {formatAgentTime(agentTimer)}
              </span>
              <button
                onClick={() => setShowAgentPanel(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <CloseOutlined style={{ fontSize: 12 }} />
              </button>
            </div>
          </div>
          {/* Steps */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-gray-500 tracking-widest uppercase">
                Execution Plan
              </span>
              <span className="text-xs text-gray-400">
                {agentSteps.filter((s) => s.status === "completed").length}/{STEP_LABELS.length} steps
              </span>
            </div>
            <div className="space-y-0.5">
              {agentSteps.map((step, idx) => {
                const isExpanded = expandedSteps.has(idx);
                const hasContent = step.logs.length > 0 || !!step.subtitle;
                const canToggle = step.status !== "pending" && hasContent;
                return (
                  <div key={idx}>
                    <div
                      className={`flex items-center gap-2 py-1.5 ${
                        canToggle ? "cursor-pointer select-none" : ""
                      }`}
                      onClick={() => {
                        if (!canToggle) return;
                        setExpandedSteps((prev) => {
                          const s = new Set(prev);
                          isExpanded ? s.delete(idx) : s.add(idx);
                          return s;
                        });
                      }}
                    >
                      {step.status === "completed" && (
                        <span className="text-green-500 flex-shrink-0">
                          <Icon icon="mdi:check-circle" width="16" height="16" />
                        </span>
                      )}
                      {step.status === "in_progress" && (
                        <span className="text-blue-500 flex-shrink-0 inline-flex animate-spin">
                          <Icon icon="mdi:loading" width="16" height="16" />
                        </span>
                      )}
                      {step.status === "pending" && (
                        <span className="text-gray-300 flex-shrink-0">
                          <Icon icon="mdi:circle-outline" width="16" height="16" />
                        </span>
                      )}
                      <span
                        className={`text-sm flex-1 ${
                          step.status === "pending" ? "text-gray-400" : "text-gray-800"
                        }`}
                      >
                        {step.label}
                      </span>
                      {step.status !== "pending" && (
                        <span className="text-gray-400 flex-shrink-0">
                          {canToggle ? (
                            <Icon
                              icon={isExpanded ? "mdi:chevron-down" : "mdi:chevron-right"}
                              width="16"
                              height="16"
                            />
                          ) : (
                            <Icon icon="mdi:chevron-right" width="16" height="16" />
                          )}
                        </span>
                      )}
                    </div>
                    {/* Collapsed preview: subtitle only */}
                    {!isExpanded && step.subtitle && step.status !== "pending" && (
                      <div className="ml-6 text-xs text-blue-500 font-medium py-0.5">
                        {step.subtitle}
                      </div>
                    )}
                    {/* Expanded logs */}
                    {isExpanded && (
                      <div className="ml-6 space-y-0.5 pb-1">
                        {step.logs.map((log, li) => (
                          <div
                            key={li}
                            className={`text-xs font-mono py-0.5 ${
                              log.startsWith("✓")
                                ? "text-green-600"
                                : "text-gray-500"
                            }`}
                          >
                            {log}
                          </div>
                        ))}
                        {step.subtitle && (
                          <div className="text-xs text-blue-500 font-medium py-0.5">
                            {step.subtitle}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Success card */}
            {agentDone && (
              <div className="mt-4 border border-green-200 bg-green-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Icon icon="mdi:file-document-check-outline" color="#16a34a" width="20" height="20" />
                  <span className="font-semibold text-green-800 text-sm">Document Generated Successfully</span>
                </div>
                <div className="space-y-1 text-xs text-gray-700 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Icon icon="mdi:file-outline" color="#6b7280" width="14" height="14" />
                    Protocol Synopsis v2.0 — 47 pages
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon icon="mdi:table-large" color="#6b7280" width="14" height="14" />
                    12 sections, 54 subsections, 89 content blocks
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon icon="mdi:checkbox-marked-outline" color="#16a34a" width="14" height="14" />
                    34/34 regulatory checkpoints passed
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon icon="mdi:clock-outline" color="#6b7280" width="14" height="14" />
                    Completed in {formatAgentTime(agentTimer)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors">
                    <Icon icon="mdi:file-document-outline" width="13" height="13" />
                    View Document
                  </button>
                  <button
                    className="text-xs font-medium text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-400 transition-colors"
                    onClick={() => setShowAgentPanel(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* Chat input */}
          <div className="border-t border-gray-100 px-3 py-3 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask the agent a question..."
              className="flex-1 text-sm text-gray-600 placeholder-gray-400 outline-none bg-transparent"
            />
            <button className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-7 h-7 flex items-center justify-center flex-shrink-0 transition-colors">
              <Icon icon="mdi:send" width="13" height="13" />
            </button>
          </div>
        </div>
      )}

      {rowToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setRowToDelete(null);
            }
          }}
          onConfirm={() => {
            setIsDeleting(true);
            setTimeout(() => {
              setData((prev) => prev.filter((r) => r.id !== rowToDelete.id));
              setIsDeleting(false);
              setShowDeleteModal(false);
              setRowToDelete(null);
            }, 500);
          }}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{rowToDelete.document_title}</b> document?
            </>
          }
          loading={isDeleting}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
        />
      )}

      {rowToRemoveFromKB && (
        <ConfirmModal
          isOpen={showKBRemoveModal}
          onClose={() => {
            setShowKBRemoveModal(false);
            setRowToRemoveFromKB(null);
          }}
          onConfirm={() => {
            setData((prev) =>
              prev.map((r) =>
                r.id === rowToRemoveFromKB.id ? { ...r, in_kb: false } : r
              )
            );
            setShowKBRemoveModal(false);
            setRowToRemoveFromKB(null);
          }}
          title="Remove from Knowledge Base"
          description={
            <>
              Are you sure you want to remove <b>{rowToRemoveFromKB.document_title}</b> from the Knowledge Base?
            </>
          }
          confirmText="Remove"
          cancelText="Cancel"
        />
      )}

      <ConfirmModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onConfirm={() => {
          setShowGenerateModal(false);
          setShowAgentPanel(true);
        }}
        title="Generate New Document"
        description={
          <>
            This will start the AI-assisted document generation process for{" "}
            <b>{trialDetails?.trial_display_id || trialDetails?.trial_id || trialId}</b>{" "}
            Protocol. The agent will guide you through configuration options before
            generating.
          </>
        }
        confirmText="Continue"
        cancelText="Cancel"
      />
    </div>
  );
}
