"use client";

import { useEffect, useState } from "react";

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
import type { FilterField } from "@/types";
import type { UploadFormEntry } from "../../../dh/UploadModal";

import { type HubRow, type DeliverableOption, toHubRow } from "../../../dh/types";

export function useDataHub({
  trialId,
  moduleId,
  deliverableId,
}: {
  trialId: number;
  moduleId: number;
  deliverableId: number;
}) {
  const [trialDetails, setTrialDetails] = useState<
    (MyTrial & { id?: number }) | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [activeTab, setActiveTab] = useState<"deliverable" | "all">("all");
  const [deliverableName, setDeliverableName] = useState<string>("");

  const [hubRows, setHubRows] = useState<HubRow[]>([]);
  const [deliverableOptions, setDeliverableOptions] = useState<
    DeliverableOption[]
  >([]);

  const [rowToDelete, setRowToDelete] = useState<HubRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [rowToRemoveFromKB, setRowToRemoveFromKB] = useState<HubRow | null>(
    null
  );
  const [showKBRemoveModal, setShowKBRemoveModal] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadModalMode, setUploadModalMode] = useState<"add" | "edit">("add");
  const [editingRow, setEditingRow] = useState<HubRow | null>(null);

  const [assocSavingIds, setAssocSavingIds] = useState<Set<number>>(new Set());
  const [kbSavingIds, setKbSavingIds] = useState<Set<number>>(new Set());

  const defaultHubFilters: FilterField[] = [
    { key: "search", label: "Search Term", chipLabel: "Search Term", type: "text", value: "" },
    { key: "category", label: "Category", chipLabel: "Category", type: "autocomplete", value: [], options: [] },
    { key: "source", label: "Source", chipLabel: "Source", type: "autocomplete", value: [], options: [] },
    { key: "file_type", label: "File Type", chipLabel: "File Type", type: "autocomplete", value: [], options: [] },
    { key: "tags", label: "Tags", chipLabel: "Tags", type: "autocomplete", value: [], options: [] },
  ];
  const [filters, setFilters] = useState<FilterField[]>(defaultHubFilters);

  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    src: string;
    file_name?: string;
    file_size_bytes?: number;
  } | null>(null);

  const [hubPagination, setHubPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) =>
      setHubPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setHubPagination((p) => ({ ...p, pageSize })),
  });

  const [deliverableRows, setDeliverableRows] = useState<HubRow[]>([]);
  const [deliverablePagination, setDeliverablePagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) =>
      setDeliverablePagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setDeliverablePagination((p) => ({ ...p, pageSize })),
  });

  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const fetchHubRows = async (opts?: {
    page?: number;
    pageSize?: number;
    overrideFilters?: FilterField[];
    overrideOptions?: DeliverableOption[];
  }) => {
    const activeFilters = opts?.overrideFilters ?? filters;
    const activePage = opts?.page ?? hubPagination.page;
    const activePageSize = opts?.pageSize ?? hubPagination.pageSize;
    const activeOptions = opts?.overrideOptions ?? deliverableOptions;

    const searchVal = (activeFilters.find((f) => f.key === "search")?.value || "") as string;
    const categoryVals = (activeFilters.find((f) => f.key === "category")?.value || []) as { value: string }[];
    const sourceVals = (activeFilters.find((f) => f.key === "source")?.value || []) as { value: string }[];
    const fileTypeVals = (activeFilters.find((f) => f.key === "file_type")?.value || []) as { value: string }[];
    const tagVals = (activeFilters.find((f) => f.key === "tags")?.value || []) as { value: string }[];

    try {
      setTableLoading(true);
      const hubResp = await listDataHubItems({
        my_trials_id: trialId,
        search: searchVal || undefined,
        category: categoryVals.length > 0 ? categoryVals[0].value : undefined,
        source: sourceVals.length > 0 ? sourceVals[0].value : undefined,
        file_type: fileTypeVals.length > 0 ? fileTypeVals[0].value : undefined,
        tags: tagVals.length > 0 ? tagVals.map((t) => t.value) : undefined,
        page: activePage,
        page_size: activePageSize,
      });
      const items = Array.isArray(hubResp?.items) ? hubResp.items : [];
      const total = hubResp?.total ?? hubResp?.pagination?.total ?? items.length;
      setHubRows(items.map((it: any) => toHubRow(it, activeOptions)));
      setHubPagination((p) => ({ ...p, total }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch data hub items");
      setHubRows([]);
    } finally {
      setTableLoading(false);
    }
  };

  const fetchDeliverableRows = async (opts?: {
    page?: number;
    pageSize?: number;
    overrideFilters?: FilterField[];
    overrideOptions?: DeliverableOption[];
  }) => {
    if (!Number.isFinite(deliverableId)) return;
    const activeFilters = opts?.overrideFilters ?? filters;
    const activePage = opts?.page ?? deliverablePagination.page;
    const activePageSize = opts?.pageSize ?? deliverablePagination.pageSize;
    const activeOptions = opts?.overrideOptions ?? deliverableOptions;

    const searchVal = (activeFilters.find((f) => f.key === "search")?.value || "") as string;
    const categoryVals = (activeFilters.find((f) => f.key === "category")?.value || []) as { value: string }[];
    const sourceVals = (activeFilters.find((f) => f.key === "source")?.value || []) as { value: string }[];
    const fileTypeVals = (activeFilters.find((f) => f.key === "file_type")?.value || []) as { value: string }[];
    const tagVals = (activeFilters.find((f) => f.key === "tags")?.value || []) as { value: string }[];

    try {
      setTableLoading(true);
      const hubResp = await listDataHubItems({
        my_trials_id: trialId,
        associated_deliverable_id: deliverableId,
        search: searchVal || undefined,
        category: categoryVals.length > 0 ? categoryVals[0].value : undefined,
        source: sourceVals.length > 0 ? sourceVals[0].value : undefined,
        file_type: fileTypeVals.length > 0 ? fileTypeVals[0].value : undefined,
        tags: tagVals.length > 0 ? tagVals.map((t) => t.value) : undefined,
        page: activePage,
        page_size: activePageSize,
      });
      const items = Array.isArray(hubResp?.items) ? hubResp.items : [];
      const total = hubResp?.total ?? hubResp?.pagination?.total ?? items.length;
      setDeliverableRows(items.map((it: any) => toHubRow(it, activeOptions)));
      setDeliverablePagination((p) => ({ ...p, total }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch deliverable hub items");
      setDeliverableRows([]);
    } finally {
      setTableLoading(false);
    }
  };

  // Re-fetch when "All Data" pagination changes (skipped on initial load)
  useEffect(() => {
    if (isInitialLoad) return;
    fetchHubRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hubPagination.page, hubPagination.pageSize]);

  // Re-fetch when "Deliverable" pagination changes (skipped on initial load)
  useEffect(() => {
    if (isInitialLoad) return;
    fetchDeliverableRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliverablePagination.page, deliverablePagination.pageSize]);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const fetchTrialDetail = async () => {
    try {
      setTrialDetails(await getTrialDetail(trialId));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my-trial detail");
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "data_hub_dashboard",
        trial_id: trialId,
      } as any);
      const tagOpts = convertSingleOptions(resp?.tags || []);
      const categoryOpts = (resp?.categories || []).map((c: string) => ({ label: c, value: c }));
      const sourceOpts = (resp?.sources || []).map((s: string) => ({ label: s, value: s }));
      const fileTypeOpts = (resp?.file_types || []).map((ft: string) => ({ label: ft, value: ft }));
      setAvailableTags(tagOpts);
      setFilters((prev) =>
        prev.map((f) => {
          if (f.key === "category") return { ...f, options: categoryOpts };
          if (f.key === "source") return { ...f, options: sourceOpts };
          if (f.key === "file_type") return { ...f, options: fileTypeOpts };
          if (f.key === "tags") return { ...f, options: tagOpts.map((t: any) => ({ label: String(t.value), value: String(t.value) })) };
          return f;
        })
      );
    } catch (err: any) {
      console.error("Failed to fetch filter options:", err);
    }
  };

  const fetchVisibleDeliverables = async () => {
    try {
      if (!Number.isFinite(trialId) || !Number.isFinite(moduleId)) {
        setDeliverableOptions([]);
        setHubRows([]);
        return;
      }

      const resp = await getKScribeDeliverables({
        trial_id: trialId,
        module_id: moduleId,
      });
      const deliverables = resp?.deliverables || [];

      const options: DeliverableOption[] = deliverables.map((d: any) => {
        const id = Number(d.id);
        const name = d.deliverable_name || d.name || `Deliverable #${d.id}`;
        return { id, name, label: name, value: id };
      });
      setDeliverableOptions(options);

      await Promise.all([
        fetchHubRows({ overrideOptions: options, page: 1, pageSize: hubPagination.pageSize }),
        fetchDeliverableRows({ overrideOptions: options, page: 1, pageSize: deliverablePagination.pageSize }),
      ]);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch data hub items");
      setDeliverableOptions([]);
      setHubRows([]);
    }
  };

  const refreshHubRows = async () => {
    await Promise.all([fetchHubRows(), fetchDeliverableRows(), fetchFilterOptions()]);
  };

  // Init on mount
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
        setIsInitialLoad(false);
      }
    };
    initializeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  // Resolve deliverable name
  useEffect(() => {
    setActiveTab("deliverable");
    (async () => {
      try {
        const responseData = await getKScribeDeliverables({
          trial_id: trialId,
          module_id: moduleId,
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

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleUploadModalSave = async (entries: UploadFormEntry[]) => {
    try {
      if (uploadModalMode === "edit") {
        const entry = entries[0];
        if (!entry) return;

        const assocDeliverableIds = (
          editingRow?.associatedDeliverables || []
        ).map((opt) => Number(opt?.value ?? opt?.id));

        const payload: {
          title?: string;
          category?: string;
          source?: string;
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
          source: entry.source?.trim() || undefined,
          notes: entry.notes || "",
          tags: entry.tags || [],
          associated_deliverable_ids: assocDeliverableIds.length
            ? assocDeliverableIds
            : [],
        };

        if (entry.file) {
          payload.upload_file = entry.file;
          payload.mime_type = entry.file.type || undefined;
          payload.file_name = entry.file.name;
          payload.file_size_bytes = entry.file.size;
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

      // ADD MODE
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
        .map((entry) => ({
          entry,
          payload: {
            my_trials_id: trialId,
            source_id_hash: `${entry.title}-${entry.id}`,
            source_content_hash: `${entry.title}-${entry.id}-hash`,
            upload_file: entry.file!,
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
            associated_deliverable_ids: [deliverableId],
          },
        }));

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
          failures.push({ idx, error: res.reason });
          console.error(
            `[DataHub] Failed to add item '${payloads[idx].entry.title}' (idx=${idx}):`,
            res.reason?.message || res.reason
          );
        }
      });

      await refreshHubRows();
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

  const handleTagsSave = async (row: HubRow, val: string[]) => {
    try {
      await patchDataHubItem(row.id, { tags: val });
    } catch (err: any) {
      console.error(err?.message || "Failed to update tags");
    }
  };

  const handleNotesSave = async (row: HubRow, notes: string) => {
    try {
      await patchDataHubItem(row.id, { notes });
    } catch (err: any) {
      console.error(err?.message || "Failed to update notes");
    }
  };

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

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
  };

  // Apply: reset to page 1 and trigger backend re-fetch with current filter values
  const handleApplyFilters = () => {
    setHubPagination((p) => ({ ...p, page: 1 }));
    setDeliverablePagination((p) => ({ ...p, page: 1 }));
    fetchHubRows({ page: 1 });
    fetchDeliverableRows({ page: 1 });
  };

  // Reset: clear values, preserve API-loaded options, and re-fetch with no filters
  const handleResetFilters = () => {
    const clearedFilters = filters.map((f) => ({
      ...f,
      value: f.type === "text" ? "" : [],
    }));
    setFilters(clearedFilters);
    setHubPagination((p) => ({ ...p, page: 1 }));
    setDeliverablePagination((p) => ({ ...p, page: 1 }));
    fetchHubRows({ page: 1, overrideFilters: clearedFilters });
    fetchDeliverableRows({ page: 1, overrideFilters: clearedFilters });
  };

  const handleRemoveFilter = (key: string) => {
    const updatedFilters = filters.map((f) =>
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
    );
    setFilters(updatedFilters);
    fetchHubRows({ page: 1, overrideFilters: updatedFilters });
    fetchDeliverableRows({ page: 1, overrideFilters: updatedFilters });
  };

  const handleAddToKnowledgeBase = async (row: HubRow) => {
    setKbSavingIds((prev) => {
      const s = new Set(prev);
      s.add(row.id);
      return s;
    });
    try {
      await addDataHubToKnowledgeBase({
        data_hub_ids: [row.id],
        trial_id: trialId,
        module_id: moduleId,
        deliverable_id: deliverableId,
      });
      setHubRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, in_kb: true } : r))
      );
      setDeliverableRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, in_kb: true } : r))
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

  const handleRemoveFromKnowledgeBase = async (row: HubRow) => {
    setKbSavingIds((prev) => {
      const s = new Set(prev);
      s.add(row.id);
      return s;
    });
    try {
      setHubRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, in_kb: false } : r))
      );
      setDeliverableRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, in_kb: false } : r))
      );
      showSuccessToast(`"${row.title}" removed from knowledge base`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to remove from knowledge base");
    } finally {
      setKbSavingIds((prev) => {
        const s = new Set(prev);
        s.delete(row.id);
        return s;
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDataHubItem(rowToDelete.id);
      setHubRows((prev) => prev.filter((f) => f.id !== rowToDelete.id));
    } catch (err: any) {
      console.error(err?.message || "Failed to delete data hub item");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setRowToDelete(null);
    }
  };

  const handleOpenDocument = (row: HubRow) => {
    const src = row.s3_url;
    if (!src) {
      console.warn("No document URL available for this row");
      return;
    }
    setSelectedDocument({
      src,
      file_name: row.file_name || row.title || `Item #${row.id}`,
      file_size_bytes: row.file_size_bytes,
    });
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  return {
    // Trial / meta
    trialDetails,
    loading,
    tableLoading,
    deliverableName,
    activeTab,
    setActiveTab,
    // Hub data
    hubRows,
    setHubRows,
    deliverableOptions,
    availableTags,
    deliverableRows,
    hubPagination,
    deliverablePagination,
    // Delete
    rowToDelete,
    setRowToDelete,
    showDeleteModal,
    setShowDeleteModal,
    isDeleting,
    handleConfirmDelete,
    // KB remove
    rowToRemoveFromKB,
    setRowToRemoveFromKB,
    showKBRemoveModal,
    setShowKBRemoveModal,
    // Upload modal
    uploadModalOpen,
    setUploadModalOpen,
    uploadModalMode,
    setUploadModalMode,
    editingRow,
    setEditingRow,
    handleUploadModalSave,
    // Saving indicators
    assocSavingIds,
    kbSavingIds,
    // Filters
    filters,
    handleFilterChange,
    handleApplyFilters,
    handleResetFilters,
    handleRemoveFilter,
    // Cell handlers
    handleTagsSave,
    handleNotesSave,
    handleAssocDeliverablesSave,
    handleAddToKnowledgeBase,
    handleRemoveFromKnowledgeBase,
    // Document viewer
    showDocumentViewer,
    selectedDocument,
    handleOpenDocument,
    handleCloseDocumentViewer,
  };
}
