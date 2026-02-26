"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { UploadOutlined, DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { getTrialDetail } from "@/app/api/my-trials/apb";
import type { MyTrial } from "@/types/my-trials";
import Spin from "@/components/ui/Spin";
import { AutocompleteOption } from "@/types/pipelines";
import { convertSingleOptions } from "@/utils";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import UploadDocumentsModal, {
  UploadFormEntry,
} from "./UploadModal";
import ConfirmModal from "@/components/ui/ConfirmModal";

type UploadedFileRow = {
  id: number;
  date: string;
  title: string;
  url: string;
  category: string;
  source: string;
  notes: string;
  tags: string[];
};

export default function MyTrialKnowledgeBasePage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] = useState<(MyTrial & { id?: number }) | null>(null);
  const [loading, setLoading] = useState(false);

  // Tag options for TagCell (mocked from general filter values)
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);

  const userData = typeof window !== "undefined" ? localStorage.getItem("user-data") : null;

  const isKitsaAdmin = useMemo(() => {
    if (!userData) return false;
    try {
      return JSON.parse(userData).kitsa_admin;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return false;
    }
  }, [userData]);

  // --- Uploaded documents state (mock) ---
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileRow[]>([
    {
      id: 1,
      date: "2025-11-15",
      title: "Study Protocol v1.0",
      url: "/mock-downloads/study-protocol-v1.pdf",
      category: "Protocol",
      source: "Sponsor Upload",
      notes: "Initial draft protocol",
      tags: ["protocol", "draft"],
    },
    {
      id: 2,
      date: "2025-11-18",
      title: "Investigator Brochure",
      url: "/mock-downloads/investigator-brochure.pdf",
      category: "Clinical/Nonclinical",
      source: "CRO Upload",
      notes: "For investigator review",
      tags: ["IB", "safety"],
    },
    {
      id: 3,
      date: "2025-11-20",
      title: "Informed Consent Form",
      url: "/mock-downloads/icf.pdf",
      category: "Patient",
      source: "Sponsor Upload",
      notes: "",
      tags: ["ICF"],
    },
  ]);

  const [fileToDelete, setFileToDelete] = useState<UploadedFileRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal open state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // --- pagination for uploaded files table (client-side) ---
  const [uploadedPagination, setUploadedPagination] = useState({
    page: 1,
    pageSize: 10,
    total: uploadedFiles.length,
    onPageChange: (page: number) =>
      setUploadedPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setUploadedPagination((p) => ({ ...p, pageSize })),
  });

  // keep total in sync when uploadedFiles changes
  useEffect(() => {
    setUploadedPagination((p) => ({ ...p, total: uploadedFiles.length }));
  }, [uploadedFiles.length]);

  // slice uploadedFiles for current page
  const pagedUploadedFiles = useMemo(() => {
    const start = (uploadedPagination.page - 1) * uploadedPagination.pageSize;
    const end = start + uploadedPagination.pageSize;
    return uploadedFiles.slice(start, end);
  }, [uploadedFiles, uploadedPagination.page, uploadedPagination.pageSize]);

  // Initialize data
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
      console.log("Fetched my-trial detail:", responseData);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_protocol_dashboard",
      });
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch tag options:", err);
    }
  };

  const handleUploadModalSave = (entries: UploadFormEntry[]) => {
    const today = new Date().toISOString().slice(0, 10);

    const newRows: UploadedFileRow[] = entries.map((entry) => ({
      id: Date.now() + Math.random(),
      date: today,
      title: entry.title.trim(),
      url: `/mock-downloads/${encodeURIComponent(entry.file?.name || entry.title)}`,
      category: entry.category || "Other",
      source: "Manual Upload",
      notes: "",
      tags: [],
    }));

    setUploadedFiles((prev) => [...newRows, ...prev]);
  };

  const deleteUploadedFile = (row: UploadedFileRow) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== row.id));
  };

  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;
    setIsDeleting(true);
    try {
      // mock delete – here you’d call your API if needed
      deleteUploadedFile(fileToDelete);
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setFileToDelete(null);
    }
  };

  // Columns for the uploaded documents table
  const uploadedColumns = [
    {
      label: "Date",
      accessor: "date",
      sortable: true,
      renderCell: (row: UploadedFileRow) => (
        <span className="text-sm text-gray-800">{row.date}</span>
      ),
      width: "130px",
    },
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: UploadedFileRow) => {
        const handleDownloadEmptyFile = () => {
          const blob = new Blob([""], { type: "application/octet-stream" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");

          const safeTitle = row.title?.trim() || "document";
          const hasExtension = /\.[a-zA-Z0-9]+$/.test(safeTitle);
          const fileName = hasExtension ? safeTitle : `${safeTitle}.txt`;

          link.href = url;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        };

        return (
          <button
            type="button"
            onClick={handleDownloadEmptyFile}
            className="text-left text-sm text-[#1677ff] underline hover:text-[#0958d9]"
          >
            {row.title}
          </button>
        );
      },
      width: "260px",
    },
    {
      label: "Category",
      accessor: "category",
      sortable: true,
      renderCell: (row: UploadedFileRow) => (
        <span className="text-sm text-gray-800">{row.category}</span>
      ),
      width: "160px",
    },
    {
      label: "Source",
      accessor: "source",
      sortable: true,
      renderCell: (row: UploadedFileRow) => (
        <span className="text-sm text-gray-800">{row.source}</span>
      ),
      width: "160px",
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: true,
      editable: true,
      renderCell: (row: UploadedFileRow, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={async (_payload: any) => {
            // mock persistence
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, notes: value || "" } : f
              )
            );
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
        />
      ),
      width: "260px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: UploadedFileRow, _value: any, onEdit: (val: string[]) => void) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            // mock persistence
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, tags: payload.tags || [] } : f
              )
            );
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={(val: string[]) => {
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, tags: val } : f
              )
            );
            onEdit(val);
          }}
          value={row.tags || []}
        />
      ),
      width: "200px",
    },
    {
      label: "Action",
      accessor: "uploaded_action",
      renderCell: (row: UploadedFileRow) => {
        const buttons = [
          {
            icon: (
              <Icon
                icon="bi:pencil-square"
                color="#1890ff"
                width="14"
                height="14"
              />
            ),
            onClick: () => {
              // stub – hook into edit flow later
              console.log("Edit uploaded file", row);
            },
            ariaLabel: "edit-uploaded-file",
            title: "Edit",
          },
          {
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setFileToDelete(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "delete-uploaded-file",
            title: "Delete",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "120px",
    },
  ];

  // Add this, same pattern as Document Hub
  const tableButtons = [
    {
      onClick: () => {
        setUploadModalOpen(true);
      },
      ariaLabel: "upload-file",
      title: "Upload File",
      variant: "primary" as const,
      startIcon: <UploadOutlined />,
    },
  ];

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    { title: trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId), to: `/kscribe/${trialId}/${moduleId}/deliverables` },
    { title: "Knowledge Base" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading={
            !trialDetails
              ? undefined
              : trialDetails.trial_title
                ? `${trialDetails.trial_id || trialDetails.trial_display_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id || trialDetails.trial_display_id
          }
          subheading={"Knowledge Base"}
        />

        {loading ? (
          <div className="min-h-[200px] flex items-center justify-center">
            <Spin size="medium" color="#1677ff" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Conditions (if any) */}
            {trialDetails?.conditions &&
              Array.isArray(trialDetails.conditions) &&
              trialDetails.conditions.length > 0 && (
                <div className="flex items-start gap-2">
                  <span className="text-sm font-medium text-gray-900 whitespace-nowrap">
                    Conditions:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {trialDetails.conditions.slice(0, 15).map((condition, idx) => (
                      <Chip key={idx} label={condition} status="tag" className="text-xs" />
                    ))}
                    {trialDetails.conditions.length > 15 && (
                      <span className="text-xs text-gray-500">
                        +{trialDetails.conditions.length - 15} more
                      </span>
                    )}
                  </div>
                </div>
              )}

            {/* Upload section */}
            <section className="border border-gray-200 rounded-lg p-4">
              <Table
                id="knowledge-base-uploaded-files"
                columns={uploadedColumns}
                data={pagedUploadedFiles}
                loading={false}
                filters={[]}
                buttons={tableButtons}
                onFilterChange={() => { }}
                onApplyFilters={() => { }}
                onResetFilters={() => { }}
                onRemoveFilter={() => { }}
                pagination={uploadedPagination}
              />
            </section>
          </div>
        )}
      </MainCard>

      {/* Upload modal */}
      <UploadDocumentsModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSave={handleUploadModalSave}
      />

      {fileToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setFileToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{fileToDelete.title}</b> document?
            </>
          }
          loading={isDeleting}
          confirmText="Delete"
          cancelText="Cancel"
        />
      )}
    </div>
  );
}
