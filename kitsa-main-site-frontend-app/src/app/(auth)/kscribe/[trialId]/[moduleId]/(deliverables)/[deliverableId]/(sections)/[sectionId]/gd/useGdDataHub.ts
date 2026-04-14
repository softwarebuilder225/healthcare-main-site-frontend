"use client";

import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import {
  listDataHubItems,
  patchDataHubItem,
  addDataHubItem,
} from "@/app/api/my-trials/apb";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import { convertSingleOptions } from "@/utils";
import { showErrorToast } from "@/components/ui/Toast";

import type { AutocompleteOption } from "@/types/pipelines";
import { type HubRow, toHubRow } from "../../../../../dh/types";
import type { AddTemplateEntry } from "./AddTemplateModal";

/** Minimal shape for Data Hub list rows when merging (API items are untyped in ListDataHubItemsResult). */
type DataHubListItem = { id: number } & Record<string, unknown>;

export function useGdDataHub({
  trialId,
  deliverableId,
}: {
  trialId: number;
  deliverableId: number;
}) {
  const [docsRows, setDocsRows] = useState<HubRow[]>([]);
  const [templatesRows, setTemplatesRows] = useState<HubRow[]>([]);
  const [deliverableRows, setDeliverableRows] = useState<HubRow[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [availableTags, setAvailableTags] = useState<AutocompleteOption[]>([]);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    src: string;
    file_name?: string;
    file_size_bytes?: number;
  } | null>(null);

  const [docsPagination, setDocsPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setDocsPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setDocsPagination((p) => ({ ...p, pageSize })),
  });

  const [templatesPagination, setTemplatesPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) =>
      setTemplatesPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setTemplatesPagination((p) => ({ ...p, pageSize })),
  });

  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // ── Fetch filter options (tags) ──
  const fetchFilterOptions = async () => {
    try {
      const resp = await agenticPlatformGeneralFilterValues({
        module: "data_hub_dashboard",
        trial_id: trialId,
      } as any);
      setAvailableTags(convertSingleOptions(resp?.tags || []));
    } catch (err: any) {
      console.error("Failed to fetch filter options:", err);
    }
  };

  // ── Fetch: Regulatory Documents (source=System, category=Regulatory Document) ──
  const fetchDocsRows = async (opts?: { page?: number; pageSize?: number }) => {
    const activePage = opts?.page ?? docsPagination.page;
    const activePageSize = opts?.pageSize ?? docsPagination.pageSize;
    try {
      setTableLoading(true);
      const resp = await listDataHubItems({
        my_trials_id: trialId,
        category: "Regulatory Document",
        source: "System",
        page: activePage,
        limit: activePageSize,
      });
      const items = Array.isArray(resp?.items) ? resp.items : [];
      const total = resp?.total_items ?? resp?.total ?? items.length;
      setDocsRows(items.map((it: any) => toHubRow(it, [])));
      setDocsPagination((p) => ({ ...p, total }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch documents");
      setDocsRows([]);
    } finally {
      setTableLoading(false);
    }
  };

  // ── Fetch: Documents associated with this deliverable (for Update Existing dropdown) ──
  const fetchDeliverableRows = async () => {
    if (!Number.isFinite(deliverableId)) return;
    try {
      const resp = await listDataHubItems({
        my_trials_id: trialId,
        associated_deliverable_id: deliverableId,
        page: 1,
        limit: 200,
      });
      const items = Array.isArray(resp?.items) ? resp.items : [];
      setDeliverableRows(items.map((it: any) => toHubRow(it, [])));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch deliverable documents");
      setDeliverableRows([]);
    }
  };

  // ── Fetch: Templates (category=Template, source=Kitsa OR source=System) ──
  // The API only accepts a single source value, so we fire two parallel requests
  // and merge the results, deduplicating by id.
  const fetchTemplatesRows = async (opts?: {
    page?: number;
    pageSize?: number;
  }) => {
    const activePage = opts?.page ?? templatesPagination.page;
    const activePageSize = opts?.pageSize ?? templatesPagination.pageSize;
    try {
      setTableLoading(true);
      const [kitsaResp, systemResp] = await Promise.all([
        listDataHubItems({
          my_trials_id: trialId,
          category: "Templates",
          source: "Kitsa",
          page: activePage,
          limit: activePageSize,
        }).catch(() => null),
        listDataHubItems({
          my_trials_id: trialId,
          category: "Templates",
          source: "System",
          page: activePage,
          limit: activePageSize,
        }).catch(() => null),
      ]);

      const kitsaItems: DataHubListItem[] = Array.isArray(kitsaResp?.items)
        ? (kitsaResp.items as DataHubListItem[])
        : [];
      const systemItems: DataHubListItem[] = Array.isArray(systemResp?.items)
        ? (systemResp.items as DataHubListItem[])
        : [];

      // Merge and deduplicate by id
      const seen = new Set<number>();
      const merged: DataHubListItem[] = [];
      for (const it of [...kitsaItems, ...systemItems]) {
        if (!seen.has(it.id)) {
          seen.add(it.id);
          merged.push(it);
        }
      }

      const kitsaTotal =
        kitsaResp?.total_items ?? kitsaResp?.total ?? kitsaItems.length;
      const systemTotal =
        systemResp?.total_items ?? systemResp?.total ?? systemItems.length;

      setTemplatesRows(merged.map((it) => toHubRow(it, [])));
      setTemplatesPagination((p) => ({
        ...p,
        total: kitsaTotal + systemTotal,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch templates");
      setTemplatesRows([]);
    } finally {
      setTableLoading(false);
    }
  };

  // Re-fetch docs when pagination changes (skip initial mount)
  useEffect(() => {
    if (isInitialLoad) return;
    fetchDocsRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docsPagination.page, docsPagination.pageSize]);

  // Re-fetch templates when pagination changes (skip initial mount)
  useEffect(() => {
    if (isInitialLoad) return;
    fetchTemplatesRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templatesPagination.page, templatesPagination.pageSize]);

  // Initial load – fetch both tables, deliverable docs, and filter options in parallel
  useEffect(() => {
    if (!trialId) return;
    Promise.all([
      fetchDocsRows({ page: 1 }),
      fetchTemplatesRows({ page: 1 }),
      fetchDeliverableRows(),
      fetchFilterOptions(),
    ]).finally(() => setIsInitialLoad(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trialId]);

  // ── Add template save ──
  const handleAddTemplateSave = async (entries: AddTemplateEntry[]) => {
    const valid = entries.filter(
      (e) => e.file && e.title.trim() && e.category && e.source,
    );
    if (!valid.length) return;

    await Promise.allSettled(
      valid.map((entry) =>
        addDataHubItem({
          my_trials_id: trialId,
          source_id_hash: `${entry.title}-${Date.now()}`,
          source_content_hash: `${entry.title}-${Date.now()}-hash`,
          upload_file: entry.file!,
          title: entry.title.trim(),
          category: entry.category,
          source: entry.source,
          file_name: entry.file!.name,
          file_size_bytes: entry.file!.size,
          file_type: entry.file!.type
            ? entry.file!.type.split("/").pop()
            : undefined,
          mime_type: entry.file!.type || undefined,
        }),
      ),
    );

    // Refresh templates table after upload
    await fetchTemplatesRows({ page: 1 });
  };

  // ── Inline tag save ──
  const handleTagsSave = async (
    row: HubRow,
    tags: string[],
    setRows: Dispatch<SetStateAction<HubRow[]>>,
  ) => {
    try {
      await patchDataHubItem(row.id, { tags });
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, tags } : r)),
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save tags");
    }
  };

  // ── Inline notes save ──
  const handleNotesSave = async (
    row: HubRow,
    notes: string,
    setRows: Dispatch<SetStateAction<HubRow[]>>,
  ) => {
    try {
      await patchDataHubItem(row.id, { notes });
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, notes } : r)),
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save notes");
    }
  };

  // ── Document viewer ──
  const handleOpenDocument = (row: HubRow) => {
    if (!row.s3_url) return;
    setSelectedDocument({
      src: row.s3_url,
      file_name: row.file_name,
      file_size_bytes: row.file_size_bytes,
    });
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  return {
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
    handleAddTemplateSave,
    handleTagsSave,
    handleNotesSave,
  };
}
