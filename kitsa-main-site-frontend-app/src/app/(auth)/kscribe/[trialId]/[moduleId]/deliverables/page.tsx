"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SaveOutlined, LoadingOutlined } from "@ant-design/icons";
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
import { getKScribeDeliverables } from "@/app/api/kscribe";
import {
  getTrialDetail,
  updateTrial,
  updateDeliverable,
} from "@/app/api/my-trials/apb";
import type { MyTrial, DeliverableRow } from "@/types/my-trials";
import { AutocompleteOption } from "@/types/pipelines";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import EditDeliverableModal from "./EditDeliverableModal";

export default function MyTrialDeliverablesPage() {
  const router = useRouter();
  const params = useParams();
  const trialId = params.trialId as string;
  const moduleId = params.moduleId as string;
  const numericTrialId = Number(trialId);
  const numericModuleId = Number(moduleId);

  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [notes, setNotes] = useState("");
  const [isNoteUpdating, setIsNoteUpdating] = useState(false);
  const [statusOptions, setStatusOptions] = useState<AutocompleteOption[]>([]);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [visibleDeliverables, setVisibleDeliverables] = useState<
    DeliverableRow[]
  >([]);
  // keep full list for client-side pagination
  const [allDeliverables, setAllDeliverables] = useState<DeliverableRow[]>([]);

  const [isSavingEditDocument, setIsSavingEditDocument] = useState(false);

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

  // ---- helpers: fetch detail, deliverables, filters ----

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
      setNotes(responseData?.notes || "");
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const sortByDisplayOrder = (rows: DeliverableRow[]) =>
    rows.slice().sort((a, b) => {
      const ao = a.display_order ?? Number.MAX_SAFE_INTEGER;
      const bo = b.display_order ?? Number.MAX_SAFE_INTEGER;
      return ao - bo;
    });

  const fetchDeliverables = async (): Promise<DeliverableRow[]> => {
    try {
      if (!Number.isFinite(numericTrialId) || !Number.isFinite(numericModuleId)) {
        setAllDeliverables([]);
        setVisibleDeliverables([]);
        return [];
      }

      const resp = await getKScribeDeliverables({
        trial_id: numericTrialId,
        module_id: numericModuleId,
      });

      const deliverables: DeliverableRow[] = (resp?.deliverables || []).map(
        (d: any) => ({
          id: d.id,
          deliverable_uq_id: String(d.id),
          name: d.deliverable_name,
          description: d.description,
          stage: d.stage,
          category: d.deliverable_type,
          notes: d.notes ?? null,
          tags: d.tags || [],
          status: d.status,
          created_at: d.created_at,
          updated_at: d.updated_at,
          display_order: d.sequence_order,
        })
      );

      const sorted = sortByDisplayOrder(deliverables);

      setAllDeliverables(sorted);
      setVisibleDeliverables(sorted); // show all, no pagination

      return sorted;
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch KScribe deliverables");
      return [];
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setStatusOptions(convertStatusFilterOptions(resp?.status || []));
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch status/tag options:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTrialDetail(),
          fetchFilterOptions(),
          fetchDeliverables(),
        ]);
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTrialId]);

  // Refresh helper after mutations: refetch full list, then slice current page
  const refreshCurrentPage = async () => {
    setLoading(true);
    try {
      const latest = await fetchDeliverables();
      setVisibleDeliverables(latest); // ensure we use the latest data
    } finally {
      setLoading(false);
    }
  };

  // ---- notes handlers ----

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
      console.error(err?.message || "Failed to update notes");
    } finally {
      setIsNoteUpdating(false);
    }
  };

  const [showEditDeliverableModal, setShowEditDeliverableModal] =
    useState(false);
  const [editingDeliverable, setEditingDeliverable] =
    useState<DeliverableRow | null>(null);

  const handleOpenEditDeliverable = (row: DeliverableRow) => {
    setEditingDeliverable(row);
    setShowEditDeliverableModal(true);
  };

  const handleSaveEditDeliverable = async (payload: {
    description?: string;
    stage?: string;
    category?: string;
    notes?: string;
    status?: string;
    tags?: string[];
  }) => {
    if (!editingDeliverable) return;
    setIsSavingEditDocument(true);
    try {
      await updateDeliverable(editingDeliverable.id, payload);
      await refreshCurrentPage();
      showSuccessToast("Deliverable updated successfully.");
      setShowEditDeliverableModal(false);
      setEditingDeliverable(null);
    } catch (err: any) {
      console.error(err?.message || "Failed to update deliverable");
    } finally {
      setIsSavingEditDocument(false);
    }
  };

  // ---- table columns & header ----
  const columns = [
    {
      label: "Document",
      accessor: "name",
      renderCell: (row: DeliverableRow) => {
        const displayTitle = row.name;
        return (
          <Button
            variant="quaternary"
            size="small"
            title={displayTitle}
            onClick={() => {
              window.open(
                `/kscribe/${trialId}/deliverables/${row.id}/section`,
                "_blank"
              );
            }}
            className="whitespace-nowrap shadow-md"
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
        <span className="text-sm text-gray-800">{row.description || ""}</span>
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
          key={`${row.id}-${row.status}`}
          row={row}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, status: string) => ({ status })}
          availableStatus={statusOptions}
          className={"min-w-[130px]"}
          onSave={(newStatus: string) => {
            setVisibleDeliverables((prev) =>
              prev.map((d) =>
                d.id === row.id ? { ...d, status: newStatus } : d
              )
            );
          }}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: DeliverableRow,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          // Optimistically reflect saved notes in parent state too
          onSave={(newNotes: string) => {
            onEdit(newNotes);
            setVisibleDeliverables((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, notes: newNotes } : d))
            );
          }}
        />
      ),
      sortable: true,
      width: "450px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: DeliverableRow,
        _value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateDeliverable(row.id, payload);
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          value={row.tags || []}
          onSave={(newTags: string[]) => {
            onEdit(newTags);
            setVisibleDeliverables((prev) =>
              prev.map((d) => (d.id === row.id ? { ...d, tags: newTags } : d))
            );
          }}
        />
      ),
      width: "100px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: DeliverableRow) => {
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
            onClick: () => handleOpenEditDeliverable(row),
            ariaLabel: "trial-edit",
            title: "Edit Deliverable",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
    },
  ];

  const tableButtons: any[] = [];

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId),
    },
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
                ? `${trialDetails.trial_id || trialDetails?.trial_display_id}: ${trialDetails.trial_title}`
                : trialDetails.trial_id || trialDetails?.trial_display_id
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
          id="my-trial-deliverables-table"
          columns={columns}
          data={visibleDeliverables}
          loading={loading}
          filters={[]}
          buttons={tableButtons}
          onFilterChange={() => { }}
          onApplyFilters={() => { }}
          onResetFilters={() => { }}
          onRemoveFilter={() => { }}
          headerButton={
            isKitsaAdmin
              ? {
                title: "Data Hub",
                variant: "secondary",
                onClick: () => {
                  router.push(`/kscribe/${trialId}/data-hub`);
                },
              }
              : undefined
          }
        />
      </MainCard>

      <EditDeliverableModal
        isOpen={showEditDeliverableModal}
        onClose={() => {
          setShowEditDeliverableModal(false);
          setEditingDeliverable(null);
        }}
        deliverable={editingDeliverable}
        isSaving={isSavingEditDocument}
        statusOptions={statusOptions}
        availableTags={availableTags}
        onSave={handleSaveEditDeliverable}
      />
    </div>
  );
}
