"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Spin from "@/components/ui/Spin";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";
import Modal from "@/components/ui/Modal";
import DocumentViewer from "@/components/ui/DocumentViewer";
import ToggleSwitch from "@/components/ui/ToggleSwitch";

import {
  getTrialDetail,
  listDataHubItems,
  addDataHubItem,
  patchDataHubItem,
  deleteDataHubItem,
  updateDataHubItem,
  addDataHubToKnowledgeBase,
} from "@/app/api/my-trials/apb";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import { getKScribeDeliverables } from "@/app/api/kscribe";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";

import type { MyTrial } from "@/types/my-trials";
import type { AutocompleteOption } from "@/types/pipelines";

import UploadDocumentsModal, { UploadFormEntry } from "../../../dh/UploadModal";

// Include label/value so Autocomplete and mapping work without type errors
type DeliverableOption = {
  id: number;
  name: string;
  label: string;
  value: number;
};

type HubRow = {
  id: number;
  date: string;
  title: string;
  category: string;
  notes: string;
  tags: string[];
  file_name?: string;
  s3_url?: string;
  in_knowledge_base?: boolean;
  associatedDeliverables?: Array<{
    id: number;
    name: string;
    label?: string;
    value?: any;
  }>;
};

// helper: convert API item -> HubRow
const toHubRow = (
  item: any,
  deliverableOptions: DeliverableOption[]
): HubRow => {
  const pick = (id: number) => {
    const opt = deliverableOptions.find((o) => o.id === id);
    return opt ? { ...opt, label: opt.name, value: opt.id } : undefined;
  };
  return {
    id: Number(item.id),
    date: (
      item.updated_at ||
      item.created_at ||
      new Date().toISOString()
    ).slice(0, 10),
    title: item.title || item.file_name || `Item #${item.id}`,
    category: item.category || "",
    notes: item.notes || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    file_name: item.file_name || undefined,
    s3_url: item.s3_url || undefined,
    in_knowledge_base: item.in_knowledge_base ?? false,
    associatedDeliverables: Array.isArray(item.associated_deliverables)
      ? (item.associated_deliverables
        .map((dId: number) => pick(Number(dId)))
        .filter(Boolean) as any[])
      : [],
  };
};

export default function MyTrialDataHubPage({
  params,
}: {
  params: { trialId: number; moduleId: string; deliverableId: string };
}) {
  const router = useRouter();

  const { trialId, moduleId, deliverableId: deliverableIdParam } = params;

  const deliverableId = Number(deliverableIdParam);

  const numericTrialId = Number(trialId);
  const numericModuleId = Number(moduleId);

  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [loading, setLoading] = useState(false);

  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [activeTab, setActiveTab] = useState<"deliverable" | "all">("all");
  const [deliverableName, setDeliverableName] = useState<string>("");

  const [hubRows, setHubRows] = useState<HubRow[]>([]);
  // Options for Associated Deliverables selector
  const [deliverableOptions, setDeliverableOptions] = useState<
    DeliverableOption[]
  >([]);

  const [rowToDelete, setRowToDelete] = useState<HubRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // KB remove confirm state
  const [rowToRemoveFromKB, setRowToRemoveFromKB] = useState<HubRow | null>(null);
  const [showKBRemoveModal, setShowKBRemoveModal] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadModalMode, setUploadModalMode] = useState<"add" | "edit">("add");
  const [editingRow, setEditingRow] = useState<HubRow | null>(null);

  // pagination
  const [hubPagination, setHubPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setHubPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setHubPagination((p) => ({ ...p, pageSize })),
  });

  useEffect(() => {
    setHubPagination((p) => ({ ...p, total: hubRows.length }));
  }, [hubRows.length]);

  // Fetch deliverables and map to options; then fetch ALL Data Hub rows
  const fetchVisibleDeliverables = async () => {
    try {
      if (!Number.isFinite(numericTrialId) || !Number.isFinite(numericModuleId)) {
        setDeliverableOptions([]);
        setHubRows([]);
        return;
      }

      const resp = await getKScribeDeliverables({
        trial_id: numericTrialId,
        module_id: numericModuleId,
      });
      const deliverables = resp?.deliverables || [];

      // Map to options with label/value to satisfy Autocomplete typings
      const options: DeliverableOption[] = deliverables.map((d: any) => {
        const id = Number(d.id);
        const name = d.deliverable_name || d.name || `Deliverable #${d.id}`;
        return { id, name, label: name, value: id };
      });
      setDeliverableOptions(options);

      // Always fetch ALL items (do not filter by associated_deliverable_id here)
      const hubResp = await listDataHubItems({
        my_trials_id: numericTrialId,
        page: 1,
        page_size: 10,
      });

      const items = Array.isArray(hubResp?.items) ? hubResp.items : [];
      const rows: HubRow[] = items.map((it: any) => toHubRow(it, options));
      setHubRows(rows);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch data hub items");
      setDeliverableOptions([]);
      setHubRows([]);
    }
  };

  const pagedHubRows = useMemo(() => {
    const start = (hubPagination.page - 1) * hubPagination.pageSize;
    const end = start + hubPagination.pageSize;
    return hubRows.slice(start, end);
  }, [hubRows, hubPagination.page, hubPagination.pageSize]);

  // Filter rows for the dynamic deliverable tab (use full rows; no pagination slicing)
  const deliverableRows = useMemo(() => {
    if (!Number.isFinite(deliverableId)) return [];
    // Show only uploaded files that are associated with the current deliverableId
    return hubRows.filter((row) =>
      (row.associatedDeliverables || []).some(
        (opt) => Number(opt?.value ?? opt?.id) === deliverableId
      )
    );
  }, [hubRows, deliverableId]);

  // init
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTrialDetail(),
          fetchFilterOptions(),
          fetchVisibleDeliverables(),
        ]);
      } catch (error) {
        console.error("Error initializing data:", error);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  // Resolve deliverable name via backend
  useEffect(() => {
    setActiveTab("deliverable");
    (async () => {
      try {
        const responseData = await getKScribeDeliverables({
          trial_id: Number(trialId),
          module_id: Number(moduleId),
        });
        const deliverable = responseData?.deliverables?.find(
          (d: any) => d.id === deliverableId
        );
        setDeliverableName(
          deliverable?.deliverable_name ||
          deliverable?.name ||
          `Deliverable #${deliverableId}`
        );
      } catch {
        setDeliverableName(`Deliverable #${deliverableId}`);
      }
    })();
  }, [deliverableId, trialId]);

  const fetchTrialDetail = async () => {
    try {
      const responseData = await getTrialDetail(numericTrialId);
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "my_trials_dashboard",
      });
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch tag options:", err);
    }
  };

  // Helper: refresh hub rows using list API and current deliverableOptions
  const refreshHubRows = async (options = deliverableOptions) => {
    try {
      const hubResp = await listDataHubItems({
        my_trials_id: numericTrialId,
        page: 1,
        page_size: 10,
      });
      const items = Array.isArray(hubResp?.items) ? hubResp.items : [];
      const rows: HubRow[] = items.map((it: any) => toHubRow(it, options));
      setHubRows(rows);
      setHubPagination((p) => ({ ...p, total: rows.length }));
    } catch (err: any) {
      console.error(err?.message || "Failed to refresh data hub items");
    }
  };

  const handleUploadModalSave = async (entries: UploadFormEntry[]) => {
    try {
      if (uploadModalMode === "edit") {
        const entry = entries[0];
        if (!entry) return;

        const assocDeliverableIds = (
          editingRow?.associatedDeliverables || []
        ).map((opt) => Number(opt?.value ?? opt?.id));

        // Build payload for update; include file only if replaced
        const payload: {
          title?: string;
          category?: string;
          notes?: string;
          tags?: string[];
          associated_deliverable_ids?: number[];
          file_name?: string;
          file_type?: string;
          file_size_bytes?: number;
          upload_file?: File;
          mime_type?: string;
        } = {
          title: entry.title?.trim() || undefined,
          category: entry.category?.trim() || undefined,
          notes: entry.notes || "",
          tags: entry.tags || [],
          associated_deliverable_ids: assocDeliverableIds.length
            ? assocDeliverableIds
            : [],
        };

        // If a new file is selected, send it for replacement (multipart)
        if (entry.file) {
          payload.upload_file = entry.file;
          payload.mime_type = entry.file.type || undefined;
          // Provide filename and size metadata; backend will derive if omitted
          payload.file_name = entry.file.name;
          payload.file_size_bytes = entry.file.size;
          // Optional file_type (extension); backend normalizes and stores mime in metadata
          payload.file_type = entry.file.type
            ? entry.file.type.split("/").pop()
            : undefined;
        }

        await updateDataHubItem(editingRow!.id, payload);

        await refreshHubRows();

        setUploadModalOpen(false);
        setUploadModalMode("add");
        setEditingRow(null);
        return;
      }

      // ADD MODE: validate and batch save concurrently (multipart)
      const payloads = entries
        .filter((e) => {
          if (!e.file) {
            console.warn(`[DataHub] Skipping entry without file. id=${e.id}`);
            return false;
          }
          if (!e.title || !e.title.trim()) {
            console.warn(`[DataHub] Skipping entry without title. id=${e.id}`);
            return false;
          }
          return true;
        })
        .map((entry) => {
          // deliverableId always comes from URL params — auto-associate with it
          const associatedIds = [deliverableId];

          return {
            entry,
            payload: {
              my_trials_id: numericTrialId,
              source_id_hash: `${entry.title}-${entry.id}`,
              source_content_hash: `${entry.title}-${entry.id}-hash`,
              upload_file: entry.file!, // multipart file
              mime_type: entry.file?.type,
              title: entry.title.trim(),
              file_name: entry.file?.name || entry.title.trim(),
              file_type: entry.file?.type
                ? entry.file.type.split("/").pop()
                : undefined,
              file_size_bytes: entry.file?.size,
              category: entry.category.trim(),
              notes: entry.notes || "",
              tags: entry.tags || [],
              associated_deliverable_ids: associatedIds,
            },
          };
        });

      if (payloads.length === 0) {
        console.warn("[DataHub] No valid entries to upload.");
        return;
      }

      const results = await Promise.allSettled(
        payloads.map(({ payload }) => addDataHubItem(payload as any))
      );

      const failures: { idx: number; error: any }[] = [];
      results.forEach((res, idx) => {
        if (res.status !== "fulfilled") {
          const { entry } = payloads[idx];
          failures.push({ idx, error: res.reason });
          console.error(
            `[DataHub] Failed to add item '${entry.title}' (idx=${idx}):`,
            res.reason?.message || res.reason
          );
        }
      });

      // Refresh from server after successful uploads
      await refreshHubRows();

      // Close modal
      setUploadModalOpen(false);
      setUploadModalMode("add");
      setEditingRow(null);

      if (failures.length > 0) {
        console.warn(
          `[DataHub] ${failures.length} of ${results.length} uploads failed.`
        );
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to save uploads");
    }
  };

  // Persist tags change via PATCH
  const handleTagsSave = async (row: HubRow, val: string[]) => {
    try {
      await patchDataHubItem(row.id, { tags: val });
    } catch (err: any) {
      console.error(err?.message || "Failed to update tags");
    }
  };

  // Persist notes change via PATCH
  const handleNotesSave = async (row: HubRow, notes: string) => {
    try {
      await patchDataHubItem(row.id, { notes });
    } catch (err: any) {
      console.error(err?.message || "Failed to update notes");
    }
  };

  // Add state to control UI during association save
  const [assocSavingIds, setAssocSavingIds] = useState<Set<number>>(new Set());

  // Track which rows are being added to the KB
  const [kbSavingIds, setKbSavingIds] = useState<Set<number>>(new Set());

  const handleAssocDeliverablesSave = async (row: HubRow, next: any[]) => {
    try {
      setAssocSavingIds((prev) => {
        const s = new Set(prev);
        s.add(row.id);
        return s;
      });
      const ids = (next || [])
        .map((opt) => Number(opt?.value ?? opt?.id))
        .filter((n) => !Number.isNaN(n));
      await patchDataHubItem(row.id, { associated_deliverable_ids: ids });
    } catch (err: any) {
      console.error(err?.message || "Failed to update associations");
    } finally {
      setAssocSavingIds((prev) => {
        const s = new Set(prev);
        s.delete(row.id);
        return s;
      });
    }
  };

  const handleAddToKnowledgeBase = async (row: HubRow) => {
    setKbSavingIds((prev) => new Set(prev).add(row.id));
    try {
      await addDataHubToKnowledgeBase({
        data_hub_ids: [row.id],
        trial_id: numericTrialId,
        module_id: numericModuleId,
        deliverable_id: deliverableId,
      });
      setHubRows((prev) =>
        prev.map((r) =>
          r.id === row.id ? { ...r, in_knowledge_base: true } : r
        )
      );
      showSuccessToast(`"${row.title}" queued for knowledge base ingestion`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to add to knowledge base");
    } finally {
      setKbSavingIds((prev) => {
        const s = new Set(prev);
        s.delete(row.id);
        return s;
      });
    }
  };

  const deleteHubRow = (row: HubRow) => {
    setHubRows((prev) => prev.filter((f) => f.id !== row.id));
  };

  const handleConfirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDataHubItem(rowToDelete.id);
      deleteHubRow(rowToDelete);
    } catch (err: any) {
      console.error(err?.message || "Failed to delete data hub item");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setRowToDelete(null);
    }
  };

  // Document viewer state
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    src: string;
    file_name?: string;
  } | null>(null);

  const handleOpenDocument = (row: HubRow) => {
    const src = row.s3_url;
    const fileName = row.file_name || row.title || `Item #${row.id}`;
    if (!src) {
      console.warn("No document URL available for this row");
      return;
    }
    setSelectedDocument({ src, file_name: fileName });
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  const hubColumnsAll = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: HubRow) => (
        <button
          type="button"
          className="text-sm text-[#1677ff] hover:underline font-medium"
          onClick={() => handleOpenDocument(row)} // open viewer
        >
          {row.title}
        </button>
      ),
      width: "320px",
    },
    {
      label: "Associated Deliverables",
      accessor: "associatedDeliverables",
      sortable: false,
      renderCell: (row: HubRow, value: any, onEdit: (val: any) => void) => (
        <div className="min-w-[280px]">
          <Autocomplete
            fullWidth
            isMulti
            options={deliverableOptions}
            value={row.associatedDeliverables || []}
            placeholder="Select deliverables"
            loading={assocSavingIds.has(row.id)} // show spinner while saving
            isDisabled={assocSavingIds.has(row.id)} // block interactions while saving
            onChange={(selected: any) => {
              const next = Array.isArray(selected)
                ? selected
                : selected
                  ? [selected]
                  : [];
              setHubRows((prev) =>
                prev.map((r) =>
                  r.id === row.id ? { ...r, associatedDeliverables: next } : r
                )
              );
              if (onEdit) onEdit(next);
              handleAssocDeliverablesSave(row, next);
            }}
            menuPortalTarget={
              typeof window !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      ),
      width: "320px",
    },
    {
      label: "Category",
      accessor: "category",
      sortable: true,
      renderCell: (row: HubRow) => (
        <span className="text-sm text-gray-800">{row.category}</span>
      ),
      width: "240px",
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
          api={async (payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, tags: payload.tags || [] } : f
              )
            );
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={availableTags.map((t) => t.value as string)}
          onSave={(val: string[]) => {
            setHubRows((prev) =>
              prev.map((f) => (f.id === row.id ? { ...f, tags: val } : f))
            );
            onEdit(val);
            // Persist to backend
            handleTagsSave(row, val);
          }}
          value={row.tags || []}
        />
      ),
      width: "260px",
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
          api={async (_payload: any) => {
            setHubRows((prev) =>
              prev.map((f) =>
                f.id === row.id ? { ...f, notes: value || "" } : f
              )
            );
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          onSave={(val?: string) => {
            // Persist to backend
            handleNotesSave(row, val || "");
          }}
        />
      ),
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: HubRow) => {
        const isInKB = row.in_knowledge_base ?? false;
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
              setEditingRow(row);
              setUploadModalMode("edit");
              setUploadModalOpen(true);
            },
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
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "120px",
    },
    {
      label: "Knowledge Base",
      accessor: "knowledge_base",
      renderCell: (row: HubRow) => {
        const isInKB = row.in_knowledge_base ?? false;
        const isSaving = kbSavingIds.has(row.id);
        const buttons = [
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
                      // Switching OFF — ask for confirmation first
                      setRowToRemoveFromKB(row);
                      setShowKBRemoveModal(true);
                    } else {
                      // Switching ON — call the API
                      handleAddToKnowledgeBase(row);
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
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "140px",
    },
  ];

  // Same as hubColumnsAll but without Associated Deliverables column
  const hubColumnsDeliverable = hubColumnsAll.filter(
    (col) => col.accessor !== "associatedDeliverables"
  );

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: trialDetails?.trial_id || trialDetails?.trial_display_id || String(trialId) + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    { title: "Sections", to: `/kscribe/${trialId}/${moduleId}/${deliverableId}` },
    { title: "Data Hub" },
  ];

  // deliverableId always comes from URL params — both tabs always visible
  const tabs = [
    {
      key: "deliverable",
      label: deliverableName || "Deliverable",
      count: deliverableRows.length,
    },
    { key: "all", label: "All Data", count: hubRows.length },
  ];

  const handleTabClick = (key: "deliverable" | "all") => {
    setActiveTab(key);
  };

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
          subheading="Data Hub"
        />

        {/* Tabs header */}
        <div className="">
          <nav className="flex space-x-8 overflow-x-auto" aria-label="Tabs">
            {tabs.map((t) => {
              const isActive = activeTab === (t.key as "deliverable" | "all");
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleTabClick(t.key as "deliverable" | "all")}
                  className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors duration-200 ${isActive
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
        </div>

        {loading ? (
          <div className="min-h-[200px] flex items-center justify-center">
            <Spin size="medium" color="#1677ff" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button
                variant="secondary"
                title="Upload File"
                onClick={() => setUploadModalOpen(true)}
              />
            </div>
            {/* Tab content */}
            <section className="border border-gray-200 rounded-lg p-4">
              {activeTab === "all" && (
                <Table
                  id="document-hub-table-all"
                  columns={hubColumnsAll}
                  data={pagedHubRows}
                  loading={false}
                  filters={[]}
                  onFilterChange={() => { }}
                  onApplyFilters={() => { }}
                  onResetFilters={() => { }}
                  onRemoveFilter={() => { }}
                  pagination={hubPagination}
                  // Optional top-right header button slot
                  headerButton={{
                    title: "Data Hub",
                    variant: "secondary",
                    onClick: () => {
                      router.push(
                        `/kscribe/${trialId}/${moduleId}/dh`
                      );
                    },
                  }}
                />
              )}

              {activeTab === "deliverable" && (
                <div className="space-y-2">
                  <Table
                    id="document-hub-table-deliverable"
                    columns={hubColumnsDeliverable}
                    data={deliverableRows} // NOT using pagedDeliverableRows
                    loading={false}
                    filters={[]}
                    onFilterChange={() => { }}
                    onApplyFilters={() => { }}
                    onResetFilters={() => { }}
                    onRemoveFilter={() => { }}
                    pagination={{
                      ...hubPagination,
                      total: deliverableRows.length,
                    }}
                  />
                </div>
              )}
            </section>
          </div>
        )}
      </MainCard>

      <UploadDocumentsModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setEditingRow(null);
          setUploadModalMode("add");
        }}
        onSave={handleUploadModalSave}
        mode={uploadModalMode}
        initialRow={
          editingRow
            ? {
              id: editingRow.id,
              title: editingRow.title,
              category: editingRow.category,
              tags: editingRow.tags || [],
              notes: editingRow.notes || "",
              file_name: editingRow.file_name || "",
              associatedDeliverables: editingRow.associatedDeliverables || [],
            }
            : null
        }
        tagOptions={availableTags.map((t) => String(t.value))}
        deliverableOptions={deliverableOptions}
      />

      {rowToDelete && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setRowToDelete(null);
            }
          }}
          onConfirm={handleConfirmDelete}
          title="Confirm to delete"
          description={
            <>
              Are you sure to delete the <b>{rowToDelete.title}</b> document?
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
            setHubRows((prev) =>
              prev.map((r) =>
                r.id === rowToRemoveFromKB.id
                  ? { ...r, in_knowledge_base: false }
                  : r
              )
            );
            setShowKBRemoveModal(false);
            setRowToRemoveFromKB(null);
          }}
          title="Remove from Knowledge Base"
          description={
            <>
              Are you sure you want to remove <b>{rowToRemoveFromKB.title}</b> from the Knowledge Base?
            </>
          }
          confirmText="Remove"
          cancelText="Cancel"
        />
      )}

      {/* NEW: Document Viewer Modal */}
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
              className="w-full"
              showPreview={true}
              compact={true}
              onDownload={() => {
                console.log(
                  `📄 [DataHub] Document downloaded: ${selectedDocument.file_name}`
                );
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}
