"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  filterProtocolSections,
  updateProtocolSection,
  deleteProtocolSection,
} from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";
import { KnowledgeBase } from "@/types/protocol-agent";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { AutocompleteOption } from "@/types/pipelines";

export default function KnowledgeBasePage() {
  const router = useRouter();
  const params = useParams();

  const { protocolId, sectionId } = params;

  const FILTERS_STORAGE_KEY = "knowledge-base-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "sources",
      label: "Sources",
      chipLabel: "Sources",
      type: "autocomplete" as const,
      value: [],
      options: [
        {
          label: "Protocol File",
          value: "protocol_file",
        },
        {
          label: "Clinicaltrials.gov",
          value: "ctgov",
        },
        {
          label: "Manually Entered I/E Criteria",
          value: "manual",
        },
      ],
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
        } catch {}
      }
    }
    return defaultFilters;
  });

  const [knowledgeBaseData, setKnowledgeBaseData] = useState<KnowledgeBase[]>(
    []
  );
  const [selectedProtocol, setSelectedProtocol] = useState<any>(null);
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
      label: "ID",
      accessor: "id",
      sortable: true,
    },
    {
      label: "Document Name",
      accessor: "document_name",
      sortable: true,
    },
    {
      label: "Source",
      accessor: "source",
      sortable: true,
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
          api={updateProtocolSection}
          buildPayload={(row: KnowledgeBase, notes) => ({
            id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "500px",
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
          api={updateProtocolSection}
          buildPayload={(row: KnowledgeBase, tags: any) => ({
            id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "300px",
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
                setSelectedProtocol(row);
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
        protocol_id: parseInt(protocolId as string),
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
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchKnowledgeBaseDashboard = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            sources: [],
            tags: [],
            notes: "",
          }
        : {
            source:
              filters
                .filter((f) => f.key === "sources")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            tags:
              filters
                .filter((f) => f.key === "tags")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            notes:
              filters.filter((f) => f.key === "notes").map((f) => f.value)[0] ||
              "",
          };

      const responseData = await filterProtocolSections({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        protocol_id: protocolId,
        ...payload,
      });

      setKnowledgeBaseData(responseData?.sections || []);
      setPagination((p) => ({
        ...p,
        total: responseData.pagination.total_items,
      }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch my protocols");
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

  const handleDeleteProtocol = async () => {
    if (!selectedProtocol) return;

    setIsDeleting(true);
    deleteProtocolSection(parseInt(protocolId as string), selectedProtocol.id)
      .then(
        ({
          deleted_section_id: sectionId,
          deleted_section_title: sectionTitle,
        }) => {
          setKnowledgeBaseData((prev) =>
            prev.filter((section: KnowledgeBase) => section.id !== sectionId)
          );
          showSuccessToast(`Successfully deleted the ${sectionTitle} section.`);
        }
      )
      .catch((error) => {
        showErrorToast(error?.message || "Failed to delete knowledge base.");
      })
      .finally(() => {
        setIsDeleting(false);
        setShowDeleteModal(false);
      });
  };

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    {
      title: "Section Dashboard",
      to: `/my-protocols/${protocolId}/section`,
    },
    { title: "Knowledge Base" },
  ];

  const buttons = [
    {
      icon: <PlusOutlined />,
      onClick: () => {
        router.push(`/my-protocols/${protocolId}/section/knowledge_base/add`);
      },
      ariaLabel: "add-knowledge-base",
      title: "Add Data",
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
      {selectedProtocol && (
        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Confirm to delete"
          description={`Are you sure to delete the ${selectedProtocol.title} protocol?`}
          loading={isDeleting}
          onConfirm={handleDeleteProtocol}
        />
      )}
    </div>
  );
}
