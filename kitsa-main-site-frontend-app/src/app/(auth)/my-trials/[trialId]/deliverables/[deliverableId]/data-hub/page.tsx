"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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

import { getTrialDetail, getTrialDeliverables, listDataHubItems, addDataHubItem, patchDataHubItem, deleteDataHubItem, updateDataHubItem } from "@/app/api/my-trials/apb";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";

import type { MyTrial } from "@/types/my-trials";
import type { AutocompleteOption } from "@/types/pipelines";

import UploadDocumentsModal, {
  UploadFormEntry,
} from "./UploadModal";

// Include label/value so Autocomplete and mapping work without type errors
type DeliverableOption = { id: number; name: string; label: string; value: number };

type HubRow = {
  id: number;
  date: string;
  title: string;
  category: string;
  notes: string;
  tags: string[];
  file_name?: string;
  associatedDeliverables?: Array<{ id: number; name: string; label?: string; value?: any }>;
};

// helper: convert API item -> HubRow
const toHubRow = (item: any, deliverableOptions: DeliverableOption[]): HubRow => {
  const pick = (id: number) => {
    const opt = deliverableOptions.find((o) => o.id === id);
    return opt ? { ...opt, label: opt.name, value: opt.id } : undefined;
  };
  return {
    id: Number(item.id),
    date: (item.updated_at || item.created_at || new Date().toISOString()).slice(0, 10),
    title: item.title || item.file_name || `Item #${item.id}`,
    category: item.category || "General",
    notes: item.notes || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    file_name: item.file_name || undefined,
    associatedDeliverables: Array.isArray(item.associated_deliverables)
      ? item.associated_deliverables.map((dId: number) => pick(Number(dId))).filter(Boolean) as any[]
      : [],
  };
};

export default function MyTrialDocumentHubPage() {
  const params = useParams();
  const router = useRouter();

  const trialId = params.trialId as string;

  // deliverableId may be absent or literally the string "undefined"/"null" in bad routes
  const deliverableIdParam = (params as any)?.deliverableId as string | undefined;
  const isDeliverableIdMissing =
    !deliverableIdParam ||
    deliverableIdParam.trim() === "" ||
    deliverableIdParam.trim().toLowerCase() === "undefined" ||
    deliverableIdParam.trim().toLowerCase() === "null";

  const deliverableId = isDeliverableIdMissing ? undefined : Number(deliverableIdParam);

  const numericTrialId = Number(trialId);

  const [trialDetails, setTrialDetails] =
    useState<(MyTrial & { id?: number }) | null>(null);
  const [loading, setLoading] = useState(false);

  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [activeTab, setActiveTab] = useState<"deliverable" | "all">("all");
  const [deliverableName, setDeliverableName] = useState<string>("");

  const [hubRows, setHubRows] = useState<HubRow[]>([]);
  // Options for Associated Deliverables selector
  const [deliverableOptions, setDeliverableOptions] = useState<DeliverableOption[]>([]);

  const [rowToDelete, setRowToDelete] = useState<HubRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadModalMode, setUploadModalMode] = useState<"add" | "edit">("add");
  const [editingRow, setEditingRow] = useState<HubRow | null>(null);

  // pagination
  const [hubPagination, setHubPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setHubPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) => setHubPagination((p) => ({ ...p, pageSize })),
  });

  useEffect(() => {
    setHubPagination((p) => ({ ...p, total: hubRows.length }));
  }, [hubRows.length]);

  // Fetch deliverables and map to options; then fetch ALL Data Hub rows
  const fetchVisibleDeliverables = async () => {
    try {
      const resp = await getTrialDeliverables(numericTrialId);
      const deliverables = resp?.deliverables || [];

      // Map to options with label/value to satisfy Autocomplete typings
      const options: DeliverableOption[] = deliverables.map((d: any) => {
        const id = Number(d.id);
        const name = d.name || `Deliverable #${d.id}`;
        return { id, name, label: name, value: id };
      });
      setDeliverableOptions(options);

      // Always fetch ALL items (do not filter by associated_deliverable_id here)
      const hubResp = await listDataHubItems({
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
    if (deliverableId === undefined || Number.isNaN(deliverableId)) return [];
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
        await Promise.all([fetchTrialDetail(), fetchFilterOptions(), fetchVisibleDeliverables()]);
      } catch (error) {
        console.error("Error initializing data:", error);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  // Set tabs and resolve deliverable name via backend when deliverableId is valid
  useEffect(() => {
    if (deliverableId !== undefined && !Number.isNaN(deliverableId)) {
      setActiveTab("deliverable");
      (async () => {
        try {
          const responseData = await getTrialDeliverables(Number(trialId));
          const deliverable =
            responseData?.deliverables?.find((d: any) => d.id === deliverableId);
          setDeliverableName(deliverable?.name || `Deliverable #${deliverableId}`);
        } catch {
          setDeliverableName(`Deliverable #${deliverableId}`);
        }
      })();
    } else {
      // Keep both tabs available; default to "all"
      setActiveTab("all");
      setDeliverableName("");
    }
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

  const handleUploadModalSave = async (entries: UploadFormEntry[]) => {
    try {
      if (uploadModalMode === "edit") {
        const entry = entries[0];
        if (!entry) return;

        const assocDeliverableIds =
          (editingRow?.associatedDeliverables || []).map((opt) =>
            Number(opt?.value ?? opt?.id)
          );

        const payload: {
          title?: string;
          category?: string;
          notes?: string;
          tags?: string[];
          associated_deliverable_ids?: number[];
          file_name?: string;
          file_type?: string;
          file_size_bytes?: number;
        } = {
          title: entry.title?.trim() || undefined,
          category: entry.category?.trim() || undefined,
          notes: entry.notes || "",
          tags: entry.tags || [],
          associated_deliverable_ids: assocDeliverableIds.length ? assocDeliverableIds : [],
        };

        if (entry.file) {
          payload.file_name = entry.file.name;
          payload.file_type = entry.file.type?.split("/").pop();
          payload.file_size_bytes = entry.file.size;
        }

        const resp = await updateDataHubItem(editingRow!.id, payload);

        // Update local rows with latest values, including file_name if replaced
        setHubRows((prev) =>
          prev.map((r) =>
            r.id === editingRow!.id
              ? {
                ...r,
                title: entry.title,
                category: entry.category,
                tags: entry.tags || [],
                notes: entry.notes || "",
                // If API returns updated file_name prefer that, otherwise use selected file name, else keep current
                file_name:
                  (resp && resp.file_name) ??
                  (entry.file ? entry.file.name : r.file_name),
                associatedDeliverables:
                  (editingRow?.associatedDeliverables || []).length
                    ? editingRow!.associatedDeliverables
                    : r.associatedDeliverables,
              }
              : r
          )
        );
        return;
      }

      // add mode: call backend for each entry
      const today = new Date().toISOString().slice(0, 10);
      const created: HubRow[] = [];

      for (const entry of entries) {
        const payload = {
          my_trials_id: numericTrialId,
          source_id_hash: `${entry.title}-${entry.id}`,
          source_content_hash: `${entry.title}-${entry.id}-hash`,
          title: entry.title.trim(),
          file_name: entry.file?.name || entry.title.trim(),
          file_type: entry.file ? entry.file.type.split("/").pop() : undefined,
          file_size_bytes: entry.file?.size,
          category: entry.category.trim(),
          notes: entry.notes || "",
          tags: entry.tags || [],
          associated_deliverable_ids:
            deliverableId !== undefined && !Number.isNaN(deliverableId)
              ? [Number(deliverableId)]
              : [],
        };

        const resp = await addDataHubItem(payload);
        created.push({
          id: Number(resp?.id),
          date: today,
          title: resp?.title || payload.title,
          category: resp?.category || payload.category || "General",
          notes: resp?.notes || payload.notes || "",
          tags: Array.isArray(resp?.tags) ? resp?.tags : payload.tags || [],
          associatedDeliverables:
            Array.isArray(resp?.associated_deliverables)
              ? resp.associated_deliverables
                .map((dId: number) => {
                  const opt = deliverableOptions.find((o) => o.id === Number(dId));
                  return opt ? { ...opt, label: opt.name, value: opt.id } : undefined;
                })
                .filter(Boolean) as any[]
              : deliverableId
                ? deliverableOptions
                  .filter((o) => o.id === Number(deliverableId))
                  .map((o) => ({ ...o, label: o.name, value: o.id }))
                : [],
        });
      }

      setHubRows((prev) => [...created, ...prev]);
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

  const hubColumns = [
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: HubRow) => (
        <button
          type="button"
          className="text-sm text-[#1677ff] hover:underline font-medium"
          onClick={() => {
            window.open(`/my-trials/${trialId}/deliverables/${row.id}/section`, "_blank");
          }}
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
              const next = Array.isArray(selected) ? selected : selected ? [selected] : [];
              setHubRows((prev) =>
                prev.map((r) =>
                  r.id === row.id ? { ...r, associatedDeliverables: next } : r
                )
              );
              if (onEdit) onEdit(next);
              handleAssocDeliverablesSave(row, next);
            }}
            menuPortalTarget={typeof window !== "undefined" ? document.body : null}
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
        const buttons = [
          {
            icon: <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />,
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
      width: "140px",
    },
  ];

  const breadcrumbLinks = [
    { title: "My Trials", to: "/my-trials" },
    {
      title: trialDetails?.trial_id ?? String(trialId),
      to: `/my-trials/${trialId}/deliverables`,
    },
    { title: "Data Hub" },
  ];

  // Tabs UI
  const showDeliverableTab =
    deliverableId !== undefined && !Number.isNaN(deliverableId);

  const tabs = showDeliverableTab
    ? [
      { key: "deliverable", label: deliverableName || "Deliverable", count: deliverableRows.length },
      { key: "all", label: "All Data", count: hubRows.length },
    ]
    : [{ key: "all", label: "All Data", count: hubRows.length }];

  // Only update local state on tab click; DO NOT navigate (prevents reload and losing deliverableId)
  const handleTabClick = (key: "deliverable" | "all") => {
    setActiveTab(key);
  };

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
            {activeTab === "all" && (
              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  title="Upload File"
                  onClick={() =>
                    setUploadModalOpen(true)
                  }
                />
              </div>
            )}
            {/* Tab content */}
            <section className="border border-gray-200 rounded-lg p-4">
              {activeTab === "all" && (
                <Table
                  id="document-hub-table-all"
                  columns={hubColumns}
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
                      router.push(`/my-trials/${trialId}/deliverables/data-hub`);
                    },
                  }}
                />
              )}

              {activeTab === "deliverable" && (
                <div className="space-y-2">
                  <Table
                    id="document-hub-table-deliverable"
                    columns={hubColumns}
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
          confirmText="Delete"
          cancelText="Cancel"
        />
      )}
    </div>
  );
}