"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  filterKnowledgeBase,
  updateKnowledgeBase,
  deleteKnowledgeBase,
} from "@/app/api/my-protocols/kb";
import { myTrialsDetail } from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";
import { KnowledgeBase } from "@/types/protocol-agent";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { AutocompleteOption } from "@/types/pipelines";

export default function KnowledgeBasePage({
  params,
}: {
  params: { trialId: number; moduleId: number; deliverableId: number; sectionId: number };
}) {
  const router = useRouter();
  const { trialId, moduleId, deliverableId, sectionId } = params;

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
      chipLabel: "source",
      type: "autocomplete" as const,
      value: "",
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
      label: "Search Notes",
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

  const [trialDetails, setTrialDetails] = useState<any>(null);
  const [knowledgeBaseData, setKnowledgeBaseData] = useState<KnowledgeBase[]>(
    []
  );
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] =
    useState<KnowledgeBase | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [filterTags, setFilterTags] = useState<AutocompleteOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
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
      label: "Title",
      accessor: "title",
      sortable: true,
      renderCell: (row: KnowledgeBase) =>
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
      width: "600px",
    },
    {
      label: "Source",
      accessor: "source_type",
      sortable: true,
      width: "150px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: KnowledgeBase,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={updateKnowledgeBase}
          buildPayload={(row: KnowledgeBase, notes) => ({
            deliverable_id: deliverableId,
            knowledge_base_id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "400px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: KnowledgeBase,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={updateKnowledgeBase}
          buildPayload={(row: KnowledgeBase, tags: any) => ({
            deliverable_id: deliverableId,
            knowledge_base_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "400px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <DeleteOutlined className="text-[#EF4444]" />,
              onClick: () => {
                setSelectedKnowledgeBase(row);
                setShowDeleteModal(true);
              },
              ariaLabel: "protocol-delete",
            },
          ]}
        />
      ),
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchKnowledgeBaseDashboard(false),
          fetchMyTrialsDetail(),
        ]);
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
      const { tags = [] } = await agenticPlatformGeneralFilterValues({
        module: "knowledge_base_dashboard",
        deliverable_id: deliverableId,
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(tags),
              };
            default:
              return f;
          }
        })
      );
      setFilterTags(convertSingleOptions(tags));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchKnowledgeBaseDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
          document_name: "",
          source_type: "",
          tags: [],
          notes: "",
        }
        : {
          document_name:
            filters.filter((f) => f.key === "title").map((f) => f.value)[0] ||
            "",
          source_type:
            filters
              .filter((f) => f.key === "source_type")
              .map((f) => f.value)[0] || "",
          tags:
            filters
              .filter((f) => f.key === "tags")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || [],
          notes:
            filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
            "",
        };

      const { knowledge_base_items = [], pagination: paginationResponse = {} } =
        await filterKnowledgeBase({
          page: pagination.page - 1,
          limit: pagination.pageSize,
          deliverable_id: deliverableId,
          ...payload,
        });

      setKnowledgeBaseData(knowledge_base_items);
      setPagination((p) => ({
        ...p,
        total: paginationResponse.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch my protocols");
    }
  };

  const fetchMyTrialsDetail = async () => {
    try {
      const responseData = await myTrialsDetail({
        trial_id: trialId,
      });
      setTrialDetails(responseData);
    } catch (err: any) {
      console.error(
        err?.message || "Failed to fetch protocol sponsor trial detail"
      );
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
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        options: f.key === "tags" ? filterTags : f.options,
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

  const handleDeleteKnowledgeBase = async () => {
    if (!selectedKnowledgeBase) return;

    setIsDeleting(true);
    deleteKnowledgeBase(deliverableId, selectedKnowledgeBase.id)
      .then(({ knowledge_base_id: knowledgeBaseId, title: kbTitle }) => {
        setKnowledgeBaseData((prev) =>
          prev.filter((item: KnowledgeBase) => item.id !== knowledgeBaseId)
        );
        showSuccessToast(
          `Successfully deleted the Knowldge Base (${kbTitle}).`
        );
      })
      .catch((error) => {
        console.error(error?.message || "Failed to delete knowledge base.");
      })
      .finally(() => {
        setIsDeleting(false);
        setShowDeleteModal(false);
      });
  };

  const breadcrumbLinks = [
    { title: "KScribe", to: "/kscribe" },
    {
      title: trialDetails?.trial_id || trialDetails?.trial_display_id || trialId + " (Deliverables)",
      to: `/kscribe/${trialId}/${moduleId}/deliverables`,
    },
    {
      title: "Sections",
      to: `/kscribe/${trialId}/${moduleId}/deliverables/${deliverableId}/section`,
    },
    { title: "Knowledge Base" },
  ];

  const buttons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {
        router.push(
          `/kscribe/${trialId}/${moduleId}/deliverables/${deliverableId}/knowledge_base/${sectionId}/add`
        );
      },
      ariaLabel: "add-knowledge-base",
      title: "Add Knowledge Base",
      variant: "primary" as const,
    },
  ];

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
      {selectedKnowledgeBase && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={
            <>
              <h4>Are you sure to delete the Knowledge Base?</h4>
              <p>
                <strong>{selectedKnowledgeBase.title}</strong>
              </p>
            </>
          }
          loading={isDeleting}
          onConfirm={handleDeleteKnowledgeBase}
        />
      )}
    </div>
  );
}
