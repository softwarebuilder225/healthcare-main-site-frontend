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
import {
  getTrialDetail,
  updateTrial,
  getTrialDeliverables,
  updateTrialDeliverables,
} from "@/app/api/my-trials/apb";
import type { MyTrial, DeliverableRow } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import AddDocumentsModal from "./AddDocumentsModal";

export default function MyTrialDeliverablesPage() {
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

  // Deliverables state
  const [allDeliverables, setAllDeliverables] = useState<DeliverableRow[]>([]);

  // Add Document modal state
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [isSavingDocuments, setIsSavingDocuments] = useState(false);
  const [searchDocuments, setSearchDocuments] = useState("");

  const userData =
    typeof window !== "undefined" ? localStorage.getItem("user-data") : null;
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
      accessor: "name",
      renderCell: (row: DeliverableRow) => {
        const displayTitle = row.name;
        return (
          <Button
            variant="primary"
            title={displayTitle}
            onClick={() => {
              handleGoSection(row.id);
            }}
            className="text-black text-[0.75rem] py-[0.25rem] w-full"
          />
        );
      },
      width: "320px",
      sortable: true,
    },
    {
      label: "Description",
      accessor: "description",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">
          {row.description || ""}
        </span>
      ),
      sortable: true,
      width: "320px",
    },
    {
      label: "Regulatory Stage",
      accessor: "stage",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">{row.stage || ""}</span>
      ),
      sortable: true,
      width: "120px",
    },
    {
      label: "Category",
      accessor: "category",
      renderCell: (row: DeliverableRow) => (
        <span className="text-sm text-gray-800">{row.category || ""}</span>
      ),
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
      renderCell: (row: DeliverableRow, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={async (_payload: any) => {
            // Hook for future per-deliverable notes persistence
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
      renderCell: (row: DeliverableRow, _value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={async (_payload: any) => {
            // Hook for future per-deliverable tags persistence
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
      renderCell: (_row: DeliverableRow) => {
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
        await Promise.all([fetchTrialDetail(), fetchDeliverables(), fetchFilterOptions()]);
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

  const fetchDeliverables = async () => {
    try {
      const resp = await getTrialDeliverables(numericTrialId);
      // resp: { my_trials_id, trial_id, deliverables: [...] }
      const deliverables: DeliverableRow[] = (resp?.deliverables || []).map(
        (d: any) => ({
          id: d.id,
          deliverable_uq_id: d.deliverable_uq_id,
          name: d.name,
          description: d.description,
          stage: d.stage,
          category: d.category,
          notes: d.notes,
          tags: d.tags || [],
        })
      );
      setAllDeliverables(deliverables);
      // Initialize visible documents & selection with all deliverables
      setVisibleDocuments(deliverables);
      setSelectedDocuments(deliverables.map((d) => d.id));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_protocol_dashboard",
      });
      setStatusOptions(convertStatusFilterOptions(resp?.status || []));
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status/tag options:", err);
    }
  };

  const handleChangeNotes = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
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

  const handleGoSection = (deliverable_id: number) => {
    window.open(
      `/my-trials/${trialId}/deliverables/${deliverable_id}/section`,
      "_blank",
    );
  };

  // Table data state & selection, now driven by backend deliverables
  const [visibleDocuments, setVisibleDocuments] = useState<DeliverableRow[]>([]);

  // Selected doc ids drive BOTH table and modal "Added" state
  const [selectedDocuments, setSelectedDocuments] = useState<number[]>([]);

  // Pagination (client-side)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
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

  const toggleSelectDocument = (docId: number) => {
    setSelectedDocuments((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const removeDocument = (docId: number) => {
    setSelectedDocuments((prev) => prev.filter((id) => id !== docId));
  };

  // Save: sync selection with backend & table data
  const handleSaveDocuments = async () => {
    setIsSavingDocuments(true);
    try {
      // Map selected IDs back to deliverable_uq_ids
      const selectedDeliverables = allDeliverables.filter((d) =>
        selectedDocuments.includes(d.id)
      );
      const deliverable_uq_ids = selectedDeliverables.map(
        (d) => d.deliverable_uq_id
      );

      // Persist to backend
      await updateTrialDeliverables(numericTrialId, deliverable_uq_ids);

      // Update visible documents
      setVisibleDocuments(selectedDeliverables);
      setSelectedDocuments(selectedDeliverables.map((d) => d.id));

      showSuccessToast("Documents selection saved.");
      setShowAddDocumentModal(false);
    } catch (err: any) {
      console.error(err?.message || "Failed to save documents selection");
    } finally {
      setIsSavingDocuments(false);
    }
  };

  const tableButtons =
    isKitsaAdmin
      ? [
        {
          onClick: openAddDocumentModal,
          ariaLabel: "add-document",
          title: "Add Document",
          variant: "primary" as const,
        },
      ]
      : [];

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: trialDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}/deliverables`,
    },
    { title: "Deliverables" },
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
          subheading={"KScribe Design Studio"}
        />

        {/* Trial Header */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          <div className="col-span-12">
            <hr className="border-gray-300 my-3" />
          </div>

          <div className="col-span-12 lg:col-span-9">
            {trialDetails?.conditions &&
              Array.isArray(trialDetails?.conditions) && (
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0">
                    <h6 className="text-sm font-medium text-gray-900 whitespace-nowrap">
                      Conditions:
                    </h6>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {trialDetails.conditions
                        .slice(0, 15)
                        .map((condition: string, index: number) => (
                          <Chip
                            key={index}
                            label={condition}
                            status="tag"
                            className="text-xs"
                          />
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
        allDocuments={allDeliverables}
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
