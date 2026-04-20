"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  getTrialDetail,
  getKnowledgeBaseList,
  deleteKnowledgeBase,
  updateKnowledgeBase,
} from "@/app/api/my-trials/apb";
import { getKScribeDeliverables, getKScribeSections } from '@/app/api/kscribe';
import { convertSingleOptions } from "@/utils";
import { AutocompleteOption } from "@/types/pipelines";
import { DeliverableSection, MyTrial } from "@/types/my-trials";

interface KnowledgeBaseItem {
  id: number;
  kb_id: number;
  trial_id: number;
  module_id: number | null;
  deliverable_id: number | null;
  section_id: number | null;
  scope: string;
  source_type: string;
  title: string | null;
  url: string | null;
  nct_id: string | null;
  file_name: string | null;
  tags: string[] | null;
  notes: string | null;
}

export default function MyTrialDeliverableSectionKnowledgeBasePage() {
  const router = useRouter();
  const routeParams = useParams();
  const trialId = routeParams.trialId as string;
  const moduleId = routeParams.moduleId as string;
  const deliverableId = routeParams.deliverableId as string;

  const FILTERS_STORAGE_KEY = "knowledge-base-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "title",
      label: "Title",
      chipLabel: "Title",
      type: "text" as const,
      value: "",
    },
    {
      key: "source_type",
      label: "Source Type",
      chipLabel: "Source",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "notes",
      label: "Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
    },
  ];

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

  const [trialDetails, setTrialDetails] = useState<MyTrial | null>(null);
  const [currentDeliverable, setCurrentDeliverable] = useState<any>(null);
  const [knowledgeBaseData, setKnowledgeBaseData] = useState<KnowledgeBaseItem[]>([]);
  const [knowledgeBaseId, setKnowledgeBaseId] = useState<number | null>(null);

  const [filterTags, setFilterTags] = useState<AutocompleteOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Delete state
  const [rowToDelete, setRowToDelete] = useState<KnowledgeBaseItem | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  const columns = [

    {
      label: "Trial ID",
      accessor: "nct_id",
      sortable: true,
      renderCell: (row: KnowledgeBaseItem) =>
        row.nct_id ? (
          <a
            href={`https://clinicaltrials.gov/study/${row.nct_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1677FF] hover:underline font-normal"
          >
            {row.nct_id}
          </a>
        ) : (
          <span className="text-gray-400">—</span>
        ),
      width: "140px",
    },
    {
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: KnowledgeBaseItem) =>
        row.url ? (
          <a
            href={row.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 hover:underline no-underline"
          >
            {row.title}
          </a>
        ) : (
          <span>{row.title}</span>
        ),
      width: "400px",
    },
    {
      label: "Source",
      accessor: "source_type",
      sortable: true,
      width: "120px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: false,
      renderCell: (
        row: KnowledgeBaseItem,
        _value: any,
        onEdit: (val: string[]) => void
      ) => (
        <TagCell
          row={row}
          api={async (payload: any) => {
            await updateKnowledgeBase({
              trial_id: Number(trialId),
              kb_id: row.kb_id,
              module_id: moduleId ? Number(moduleId) : undefined,
              deliverable_id: deliverableId ? Number(deliverableId) : undefined,
              tags: payload.tags,
            });
            setKnowledgeBaseData((prev) =>
              prev.map((r) =>
                r.id === row.id ? { ...r, tags: payload.tags || [] } : r
              )
            );
          }}
          buildPayload={(_row: any, tags: string[]) => ({ tags })}
          tagOptions={filterTags.map((t) => t.value as string)}
          onSave={(val: string[]) => {
            onEdit(val);
            fetchFilterValues();
            fetchKnowledgeBaseDashboard(false);
          }}
          value={row.tags || []}
        />
      ),
      width: "260px",
    },
    {
      label: "Notes",
      accessor: "notes",
      sortable: false,
      editable: true,
      renderCell: (row: KnowledgeBaseItem, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={async (payload: any) => {
            await updateKnowledgeBase({
              trial_id: Number(trialId),
              kb_id: row.kb_id,
              module_id: moduleId ? Number(moduleId) : undefined,
              deliverable_id: deliverableId ? Number(deliverableId) : undefined,
              notes: payload.notes,
            });
            setKnowledgeBaseData((prev) =>
              prev.map((r) =>
                r.id === row.id ? { ...r, notes: payload.notes || "" } : r
              )
            );
          }}
          buildPayload={(_row: any, notes: string) => ({ notes })}
          onSave={() => {
            fetchKnowledgeBaseDashboard(false);
          }}
        />
      ),
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: KnowledgeBaseItem) => {
        const buttons = [
          // {
          //   icon: (
          //     <Icon icon="bi:pencil-square" color="#1890ff" width="14" height="14" />
          //   ),
          //   onClick: () => {},
          //   ariaLabel: "edit-knowledge-base",
          //   title: "Edit",
          // },
          {
            icon: <DeleteOutlined className="text-[#EF4444]" />,
            onClick: () => {
              setRowToDelete(row);
              setShowDeleteModal(true);
            },
            ariaLabel: "delete-knowledge-base",
            title: "Delete",
          },
        ];
        return <ActionCell buttons={buttons} />;
      },
      width: "100px",
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchMyTrialsDetail(),
          fetchMyTrialsDeliverables(),
        ]);
        const resolvedKnowledgeBaseId = await fetchMyTrialsSectionDashboard();
        if (resolvedKnowledgeBaseId != null) {
          await fetchKnowledgeBaseDashboard(false, resolvedKnowledgeBaseId);
        }
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchKnowledgeBaseDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const { tags = [], sources = [] } = await agenticPlatformGeneralFilterValues({
        module: "knowledge_base_dashboard",
        deliverable_id: Number(deliverableId),
      });

      setFilterTags(convertSingleOptions(tags));

      const tagOptions = convertSingleOptions(tags);
      const sourceOptions = sources.map((s: string) => ({ label: s, value: s }));
      setFilters((prev) =>
        prev.map((f) =>
          f.key === "source_type"
            ? { ...f, options: sourceOptions }
            : f.key === "tags"
              ? { ...f, options: tagOptions }
              : f
        )
      );
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchKnowledgeBaseDashboard = async (
    isReset: boolean,
    sectionIdOverride?: number | null
  ) => {
    try {
      const resolvedSectionId = sectionIdOverride ?? knowledgeBaseId;
      if (resolvedSectionId == null) return;

      const payload = isReset
        ? {
          document_name: undefined,
          source_type: undefined,
          tags: undefined,
          notes: undefined,
        }
        : {
          document_name:
            filters
              .filter((f) => f.key === "title")
              .map((f) => f.value)[0] || undefined,
          source_type: (() => {
            const val = filters
              .filter((f) => f.key === "source_type")
              .map((f) => f.value)[0];
            return (
              Array.isArray(val) ? val.map((v: any) => v.value)[0] : undefined
            ) as "research_agent" | "ctgov" | "data_hub" | undefined || undefined;
          })(),
          tags: (() => {
            const val = filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0];
            const arr = Array.isArray(val) ? val.map((v: any) => v.value) : [];
            return arr.length > 0 ? arr : undefined;
          })(),
          notes:
            (filters
              .filter((f) => f.key === "notes")
              .map((f) => f.value)[0] as string) || undefined,
        };

      const { knowledge_base_items = [], pagination: paginationResponse = {} } =
        await getKnowledgeBaseList({
          trial_id: Number(trialId),
          module_id: Number(moduleId),
          deliverable_id: Number(deliverableId),
          section_id: resolvedSectionId,
          page: pagination.page - 1,
          limit: pagination.pageSize,
          sort_by: "id",
          sort_dir: "desc",
          document_name: payload.document_name,
          source_type: payload.source_type,
        });

      // Apply client-side filtering for tags and notes (not supported server-side)
      const filterTagValues: string[] = isReset ? [] : (() => {
        const val = filters.filter((f) => f.key === "tags").map((f) => f.value)[0];
        return Array.isArray(val) ? val.map((v: any) => v.value) : [];
      })();
      const filterNotesValue: string = isReset ? "" : (
        (filters.filter((f) => f.key === "notes").map((f) => f.value)[0] as string) || ""
      );

      const filtered = knowledge_base_items.filter((item: KnowledgeBaseItem) => {
        if (filterTagValues.length > 0) {
          const itemTags = item.tags || [];
          if (!filterTagValues.every((t) => itemTags.includes(t))) return false;
        }
        if (filterNotesValue.trim()) {
          const itemNotes = (item.notes || "").toLowerCase();
          if (!itemNotes.includes(filterNotesValue.trim().toLowerCase())) return false;
        }
        return true;
      });

      setKnowledgeBaseData(filtered);
      setPagination((p) => ({
        ...p,
        total: (filterTagValues.length > 0 || filterNotesValue.trim())
          ? filtered.length
          : paginationResponse.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch knowledge base entries");
    }
  };

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await getTrialDetail(Number(trialId));
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial detail");
    }
  };

  const fetchMyTrialsDeliverables = async () => {
    try {
      const responseData = await getKScribeDeliverables({
        trial_id: Number(trialId),
        module_id: Number(moduleId),
      });
      const deliverable =
        responseData?.deliverables.find(
          (d: any) => d.id === Number(deliverableId)
        ) || null;
      setCurrentDeliverable(deliverable);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial deliverables");
    }
  };

  const fetchMyTrialsSectionDashboard: () => Promise<number | null> = async () => {
    try {
      const responseData = await getKScribeSections({
        trial_id: Number(trialId),
        module_id: Number(moduleId),
        deliverable_id: Number(deliverableId),
      });

      const knowledgeBaseSection = responseData?.virtual?.find(
        (section: DeliverableSection) =>
          section.section_uq_id === "kscribe_kb_research_agent"
      );
      if (knowledgeBaseSection) {
        setKnowledgeBaseId(knowledgeBaseSection.id);
        return knowledgeBaseSection.id;
      }

      setKnowledgeBaseId(null);
      return null;

    } catch (err: any) {
      console.error(err?.message || "Failed to fetch sections");
      return null;
    }
  };

  const handleConfirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      await deleteKnowledgeBase({
        trial_id: Number(trialId),
        kb_id: rowToDelete.kb_id,
        module_id: moduleId ? Number(moduleId) : undefined,
        deliverable_id: deliverableId ? Number(deliverableId) : undefined,
      });
      setKnowledgeBaseData((prev) => prev.filter((r) => r.id !== rowToDelete.id));
    } catch (err: any) {
      console.error(err?.message || "Failed to delete knowledge base entry");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
      setRowToDelete(null);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchKnowledgeBaseDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters((prev) =>
      defaultFilters.map((df) => ({
        ...df,
        options: prev.find((f) => f.key === df.key)?.options ?? df.options,
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchKnowledgeBaseDashboard(true);
    setLoading(false);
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
      title: (trialDetails?.trial_display_id || String(trialId)),
      to: `/kscribe/${trialId}/${moduleId}`,
    },
    {
      title: currentDeliverable?.deliverable_name || currentDeliverable?.name || "",
      to: `/kscribe/${trialId}/${moduleId}/${deliverableId}`,
    },
    { title: "Knowledge Base" },
  ];

  const baseButtons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {
        router.push(
          `/kscribe/${trialId}/${moduleId}/${deliverableId}/kb/ct`
        );
      },
      ariaLabel: "add-clinical-trials",
      title: "Add Clinical Trials",
      variant: "primary" as const,
    },
  ];

  const buttons = knowledgeBaseId
    ? [
      ...baseButtons,
      {
        onClick: () => {
          router.push(
            `/kscribe/${trialId}/${moduleId}/${deliverableId}/kb/${knowledgeBaseId}/ra`
          );
        },
        ariaLabel: "research-agent",
        title: "Research Agent",
        variant: "secondary" as const,
      },
    ]
    : baseButtons;

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        <Table
          id={"knowledge-base-table"}
          columns={columns}
          data={knowledgeBaseData}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={buttons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>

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
          title="Confirm Delete"
          description={
            <>
              Are you sure you want to delete <b>{rowToDelete.nct_id || `KB #${rowToDelete.kb_id}`}</b> from the knowledge base?
            </>
          }
          loading={isDeleting}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          cancelText="Cancel"
        />
      )}

    </div>
  );
}
