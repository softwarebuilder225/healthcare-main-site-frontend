"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  SaveOutlined,
  LoadingOutlined,
  TeamOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import { showSuccessToast } from "@/components/ui/Toast";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { getTrialDetail, updateTrial } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import AddDocumentsModal from "./AddDocumentsModal";

// Mockup data
const regulatoryData = [
  { id: 1, document: "Regulatory Strategy Memo", description: "Pathway (505(b)(1)/(2)), regions, milestones", regulatory_stage: "Pre-IND", category: "Strategy", status: "", tags: [], notes: "AI-ready" },
  { id: 2, document: "Target Product Profile (TPP)", description: "Desired labeling, claims, endpoints", regulatory_stage: "Pre-IND", category: "Strategy", status: "", tags: [], notes: "Strong AI use case" },
  { id: 3, document: "Labeling Gap Assessment", description: "Evidence gaps vs. intended label", regulatory_stage: "Pre-IND", category: "Strategy", status: "", tags: [], notes: "AI-augmented" },
  { id: 4, document: "Protocol Synopsis", description: "Short-form trial concept", regulatory_stage: "Pre-IND → IND", category: "Protocol", status: "", tags: [], notes: "Comes before full protocol" },
  { id: 5, document: "Full Clinical Trial Protocol", description: "ICH E6-compliant detailed protocol", regulatory_stage: "IND", category: "Protocol", status: "in_progress", tags: [], notes: "Auto-expansion from synopsis" },
  { id: 6, document: "Eligibility Criteria Package", description: "Structured I/E + feasibility scoring", regulatory_stage: "Pre-IND/IND", category: "Feasibility", status: "", tags: [], notes: "High-value for Kitsa" },
  { id: 7, document: "Investigator’s Brochure (IB)", description: "Summary of clinical + nonclinical data", regulatory_stage: "IND", category: "Clinical/Nonclinical", status: "", tags: [], notes: "AI narrative generation" },
  { id: 8, document: "Informed Consent Form (ICF)", description: "Patient-facing ethics document", regulatory_stage: "IND/CTA", category: "Patient", status: "", tags: [], notes: "Multi-language support" },
  { id: 9, document: "Statistical Analysis Plan (SAP)", description: "Statistical methods, estimands", regulatory_stage: "IND → Prior to DBL", category: "Biometrics", status: "", tags: [], notes: "AI generates shells" },
  { id: 10, document: "Slide Deck for Pre-IND/Type B Meeting", description: "Executive summary + appendix", regulatory_stage: "Any", category: "Agency Meetings", status: "", tags: [], notes: "AI builds slide deck" },
  { id: 11, document: "Meeting Request Letter", description: "FDA/EU meeting request", regulatory_stage: "Any", category: "Meetings", status: "", tags: [], notes: "Simple AI generation" },
  { id: 12, document: "Briefing Package (Pre-IND / Type B/C)", description: "Full background + sponsor positions", regulatory_stage: "Any", category: "Agency", status: "", tags: [], notes: "Auto-compiles from protocol/IB" },
  { id: 13, document: "Minutes Reconciliation", description: "Align sponsor notes with FDA minutes", regulatory_stage: "Any", category: "Agency", status: "", tags: [], notes: "AI diff + reconciliation" },
  { id: 14, document: "Orphan Drug Designation (ODD)", description: "Evidence of rarity/medical plausibility", regulatory_stage: "Pre-IND", category: "Designation", status: "", tags: [], notes: "AI-ready" },
  { id: 15, document: "Fast Track Designation", description: "Serious condition rationale", regulatory_stage: "Phase 2", category: "Designation", status: "", tags: [], notes: "AI-ready" },
  { id: 16, document: "Breakthrough / RMAT / PRIME", description: "Substantial improvement package", regulatory_stage: "Phase 2 → Pre-NDA", category: "Designation", status: "", tags: [], notes: "Data-driven" },
  { id: 17, document: "Initial Pediatric Study Plan (iPSP)", description: "US pediatric strategy", regulatory_stage: "Pre-IND/EOP2", category: "Pediatrics", status: "", tags: [], notes: "AI-augmented" },
  { id: 18, document: "Paediatric Investigation Plan (PIP)", description: "EU pediatric plan", regulatory_stage: "Pre-IND/EOP2", category: "Pediatrics", status: "", tags: [], notes: "Structured protocol generation" },
  { id: 19, document: "IND Content Readiness Map", description: "Gap analysis of IND sections", regulatory_stage: "IND", category: "Submission Prep", status: "", tags: [], notes: "AI cross-referencing" },
  { id: 20, document: "CTA Package + IMPD", description: "Quality + Nonclinical + Clinical summary", regulatory_stage: "CTA", category: "Submission", status: "", tags: [], notes: "Auto-assembly" },
  { id: 21, document: "IND Amendments", description: "Protocol/IB updates + redlines", regulatory_stage: "IND", category: "Maintenance", status: "", tags: [], notes: "AI diff engine" },
  { id: 22, document: "IND Annual Report", description: "Cumulative safety/exposure", regulatory_stage: "IND", category: "Maintenance", status: "", tags: [], notes: "AI summarization" },
  { id: 23, document: "EOP1/EOP2 Meeting Package", description: "End-of-phase synthesis", regulatory_stage: "EOP1/EOP2", category: "Meetings", status: "", tags: [], notes: "Very strong AI use case" },
  { id: 24, document: "CSR – Clinical Study Report", description: "Full ICH E3 report", regulatory_stage: "Post-study → NDA", category: "Reporting", status: "in_progress", tags: [], notes: "AI auto-drafts from data" },
  { id: 25, document: "Clinical Overview (Module 2.5)", description: "Integrated benefit–risk", regulatory_stage: "NDA/BLA", category: "Module 2", status: "", tags: [], notes: "AI-ready" },
  { id: 26, document: "Clinical Summaries (Module 2.7)", description: "Efficacy/safety summaries", regulatory_stage: "NDA/BLA", category: "Module 2", status: "", tags: [], notes: "Auto from CSR" },
  { id: 27, document: "Nonclinical Overview (2.4)", description: "Integrated nonclinical rationale", regulatory_stage: "NDA", category: "Module 2", status: "", tags: [], notes: "AI-augmented" },
  { id: 28, document: "Nonclinical Summaries (2.6)", description: "Pharmacology/toxicology", regulatory_stage: "NDA", category: "Module 2", status: "", tags: [], notes: "AI extraction" },
  { id: 29, document: "Quality Overall Summary (QOS)", description: "Executive summary of Module 3", regulatory_stage: "NDA", category: "CMC", status: "", tags: [], notes: "Structured content" },
  { id: 30, document: "USPI / SmPC / Labeling Pack", description: "Annotated label + sources", regulatory_stage: "NDA", category: "Labeling", status: "", tags: [], notes: "AI comparative labeling" },
  { id: 31, document: "Advisory Committee Briefing Book", description: "Narrative + anticipated questions", regulatory_stage: "NDA", category: "Advisory", status: "", tags: [], notes: "AI evidence synthesis" },
];

export default function MyTrialDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Add Document modal state
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [isSavingDocuments, setIsSavingDocuments] = useState(false);
  const [searchDocuments, setSearchDocuments] = useState("");

  const userData = typeof window !== "undefined" ? localStorage.getItem("user-data") : null;
  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch {
      return false;
    }
  }, [userData]);

  const columns = [
    {
      label: "Document",
      accessor: "document",
      renderCell: (row: any) => {
        const displayTitle = row.document;
        return (
          <Button
            variant="tertiary"
            title={displayTitle}
            onClick={() => {
              handleGoTrialDetail(row.id);
            }}
            className="text-black text-[0.75rem] py-[0.25rem]"
          />
        );
      },
      width: "320px",
      sortable: true,
    },
    {
      label: "Description",
      accessor: "description",
      renderCell: (row: any) => <span className="text-sm text-gray-800">{row.description}</span>,
      sortable: true,
      width: "320px",
    },
    {
      label: "Regulatory Stage",
      accessor: "regulatory_stage",
      renderCell: (row: any) => <span className="text-sm text-gray-800">{row.regulatory_stage}</span>,
      sortable: true,
      width: "120px",
    },
    {
      label: "Category",
      accessor: "category",
      renderCell: (row: any) => <span className="text-sm text-gray-800">{row.category}</span>,
      sortable: true,
      width: "100px",
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={async (payload: any) => {
            await updateTrial(numericTrialId, { status: payload.status });
          }}
          readonly
          buildPayload={(_row: any, status: string) => ({ status })}
          availableStatus={statusOptions}
          className={"min-w-[120px]"}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={async (_payload: any) => {
            // Hook for future notes persistence
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
        />
      ),
      sortable: true,
      width: "450px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, _value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={async (_payload: any) => {
            // Hook for future tags persistence
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "100px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (_row: any) => {
        const buttons = [
          {
            icon: <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />,
            onClick: () => { },
            ariaLabel: "trial-edit",
            title: "Edit Trial",
          },
          {
            icon: (
              <div className="group relative">
                <TeamOutlined className="text-[#1890ff]" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  Manage Members
                </div>
              </div>
            ),
            onClick: async () => {
              // router.push(`/my-trials/${trialId}/members`);
            },
            ariaLabel: "trial-members",
            title: "Manage Members",
          },
        ];

        if (isKitsaAdmin) {
          buttons.push({
            icon: (
              <div className="group relative">
                <DeleteOutlined className="text-[#EF4444]" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  Delete
                </div>
              </div>
            ),
            onClick: () => {
              console.log("Delete clicked", _row);
            },
            ariaLabel: "trial-delete",
            title: "Delete",
          });
        }

        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  // Init
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTrialDetail(), fetchFilterOptions()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
      setNotes(responseData?.notes || "");
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({ module: "my_protocol_dashboard" });
      setStatusOptions(convertStatusFilterOptions(resp?.status || []));
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status/tag options:", err);
    }
  };

  const handleChangeNotes = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setNotes(e.target.value);
  };

  const handleUpdateNotes = async () => {
    setIsNoteUpdating(true);
    try {
      await updateTrial(numericTrialId, { notes });
      showSuccessToast("Notes updated successfully");
      await fetchTrialDetail();
    } catch (err: any) {
      console.error(err.message || "Failed to update notes");
    } finally {
      setIsNoteUpdating(false);
    }
  };

  const handleGoTrialDetail = (id: number) => {
    if (id === 24) {
      // Open trial page in a new tab
      window.open(`/my-trials/${trialId}`, "_blank", "noopener,noreferrer");
    } else {
      // Open protocols section in a new tab
      window.open(`/my-protocols/${trialId}/section`, "_blank", "noopener,noreferrer");
    }
  };

  // Table data state (first 30 by default → also initial selection)
  const initialSelectedIds = useMemo(
    () => regulatoryData.slice(0, 30).map((d) => d.id),
    []
  );
  const [visibleDocuments, setVisibleDocuments] = useState(
    regulatoryData.filter((doc) => initialSelectedIds.includes(doc.id))
  );

  // Selected doc ids drive BOTH table and modal "Added" state
  const [selectedDocuments, setSelectedDocuments] = useState<number[]>(
    initialSelectedIds
  );

  // Pagination (client-side)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: visibleDocuments.length,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  useEffect(() => {
    setPagination((p) => ({ ...p, total: visibleDocuments.length }));
  }, [visibleDocuments.length]);

  const pagedData = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return visibleDocuments.slice(start, end);
  }, [visibleDocuments, pagination.page, pagination.pageSize]);

  // Add Document Modal logic
  const openAddDocumentModal = () => {
    setShowAddDocumentModal(true);
  };

  // Toggle in-modal selection; this immediately updates:
  //  - the badge/plus icon in the modal
  //  - the "Selected Documents (N)" count
  const toggleSelectDocument = (docId: number) => {
    setSelectedDocuments((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  // Removing from pill list does the same as toggling
  const removeDocument = (docId: number) => {
    setSelectedDocuments((prev) => prev.filter((id) => id !== docId));
  };

  // Save: sync table data with selectedDocuments
  const handleSaveDocuments = async () => {
    setIsSavingDocuments(true);
    try {
      const newVisible = regulatoryData.filter((doc) =>
        selectedDocuments.includes(doc.id)
      );
      setVisibleDocuments(newVisible);

      // Ensure selection and table count stay in sync after save
      setSelectedDocuments(newVisible.map((d) => d.id));

      showSuccessToast("Documents selection saved.");
      setShowAddDocumentModal(false);
    } finally {
      setIsSavingDocuments(false);
    }
  };

  const tableButtons = [
    {
      onClick: openAddDocumentModal,
      ariaLabel: "add-document",
      title: "Add Document",
      variant: "primary" as const,
    },
  ];

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    { title: trialDetails?.trial_id ?? String(trialId), to: `/my-trials/${trialId}/dashboard` },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible" border={true}>
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
                ? `${trialDetails.trial_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id
          }
          subheading={"Clinical Design Studio"}
        />

        {/* Trial Header */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          <div className="col-span-12">
            <hr className="border-gray-300 my-3" />
          </div>

          <div className="col-span-12 lg:col-span-9">
            {trialDetails?.conditions && Array.isArray(trialDetails?.conditions) && (
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0">
                  <h6 className="text-sm font-medium text-gray-900 whitespace-nowrap">Conditions:</h6>
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-1">
                    {trialDetails.conditions.slice(0, 15).map((condition: string, index: number) => (
                      <Chip key={index} label={condition} status="tag" className="text-xs" />
                    ))}
                    {trialDetails.conditions.length > 15 && (
                      <span className="text-xs text-gray-500">
                        +{trialDetails.conditions.length - 15} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-3 flex justify-end">
            <div className="flex items-center gap-2 w-full max-w-[400px]">
              <div className="flex-1">
                <TextField
                  multiple
                  rows={2}
                  placeholder="Notes"
                  value={notes}
                  onChange={handleChangeNotes}
                  variant="primary"
                  className="w-full"
                />
              </div>
              <button
                onClick={handleUpdateNotes}
                disabled={!notes.trim() || isNoteUpdating}
                className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="save-notes"
              >
                {isNoteUpdating ? <LoadingOutlined /> : <SaveOutlined />}
              </button>
            </div>
          </div>
        </div>

        <Table
          id={"my-trial-dashboard-table"}
          columns={columns}
          data={pagedData}
          loading={loading}
          filters={[]}
          buttons={tableButtons}
          onFilterChange={() => { }}
          onApplyFilters={() => { }}
          onResetFilters={() => { }}
          onRemoveFilter={() => { }}
          pagination={pagination}
        />
      </MainCard>

      <AddDocumentsModal
        isOpen={showAddDocumentModal}
        onClose={() => setShowAddDocumentModal(false)}
        allDocuments={regulatoryData}
        selectedDocuments={selectedDocuments}
        onToggleSelect={toggleSelectDocument}
        onRemoveSelected={removeDocument}
        searchValue={searchDocuments}
        onSearchChange={setSearchDocuments}
        onSave={handleSaveDocuments}
        isSaving={isSavingDocuments}
      />
    </div>
  );
}
