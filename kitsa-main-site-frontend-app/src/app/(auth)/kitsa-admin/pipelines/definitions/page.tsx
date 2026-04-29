// Updated UserManagementPage.tsx - Converted to PipelineDefinitionsPage
"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SettingOutlined,
  PlaySquareOutlined,
} from "@ant-design/icons";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Table from "@/components/ui/table/Table";
import Button from "@/components/ui/Button";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  createPipelineDefinition,
  deletePipelineDefinition,
  filterPipelineDefinitions,
  runPipeline,
  updatePipelineDefinition,
  updatePipelineParameters,
} from "@/app/api/pipelines/definitions";
import {
  createRecurringRun,
  updateRecurringRun,
} from "@/app/api/pipelines/definitions/recurrings";
import {
  PipelineDefinition,
  PipelineDefinitionForm,
  PipelineParameterForm,
  ResourceOption,
  PipelineStageDefinition,
  Parameter,
  ParameterValue,
  StageReference,
  RecurringRun,
} from "@/types/pipelines";
import PipelineDefinitionModal from "./DefinitionModal";
import { DeletePipelineConfirmModal } from "./DeleteModal";
import PipelineParameterModal from "./ParameterModal";
import StartModal from "./StartModal";
import { PipelineTemplate } from "@/types/pipeline_templates";
import { AdminOrganization } from "@/types/user";
import { formatRelativeTime } from "@/utils";
import RecurringRunModal from "./RecurringRunModal";

export default function PipelineDefinitionsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [data, setData] = useState<PipelineDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showParameterModal, setShowParameterModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const FILTERS_STORAGE_KEY = "pipelines-table-filters";
  const [selectedDefinition, setSelectedDefinition] =
    useState<PipelineDefinition | null>(null);
  const [selectedRecurringRun, setSelectedRecurringRun] =
    useState<RecurringRun | null>(null);
  const [showRecurringRunModal, setShowRecurringRunModal] = useState(false);
  const defaultFilters: FilterField[] = [
    {
      key: "keyword",
      label: "Keyword",
      chipLabel: "Keyword",
      type: "text" as const,
      value: "",
    },
  ];
  const [templates, setTemplates] = useState<PipelineTemplate[]>([]);
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);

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

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  const fetchPipelines = async (isReset: boolean) => {
    const { page, pageSize } = pagination;
    setLoading(true);
    try {
      const {
        data: {
          pipelines,
          pagination: { total_items: total },
        },
      } = await filterPipelineDefinitions({
        keyword: isReset
          ? ""
          : filters.find((f) => f.key === "keyword")?.value || "",
        page: page - 1,
        limit: pageSize,
      });
      setData(pipelines);
      setPagination((p) => ({ ...p, total: total }));
    } catch (error) {
      console.error("Failed to fetch pipeline definitions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchPipelines(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setPagination((p) => ({ ...p, page: 1 }));
    await fetchPipelines(true);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
            ...f,
            value: f.type === "select" ? "" : "",
          }
          : f
      )
    );
  };

  const handleAddPipeline = () => {
    setSelectedDefinition(null);
    setEditMode(false);
    setShowModal(true);
  };

  const handleEditButton = (row: PipelineDefinition) => {
    setSelectedDefinition(row);
    setEditMode(true);
    setShowModal(true);
  };

  const handleConfigure = (row: PipelineDefinition) => {
    setSelectedDefinition(row);
    setShowParameterModal(true);
  };

  const handleDeleteButton = (row: PipelineDefinition) => {
    setSelectedDefinition(row);
    setShowDeleteModal(true);
  };

  const handlerRunButton = (row: PipelineDefinition) => {
    setSelectedDefinition(row);
    setShowStartModal(true);
  };

  // ✅ Refactored: Initial load with Promise.all
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [templatesResponse, orgsResponse, pipelinesResponse] =
          await Promise.all([
            websiteGeneralFilterValues({
              module: "kitsa_admin_manage_pipelines",
            }),
            websiteGeneralFilterValues({ module: "all_org_list" }),
            filterPipelineDefinitions({
              keyword: filters.find((f) => f.key === "keyword")?.value || "",
              page: pagination.page - 1,
              limit: pagination.pageSize,
            }),
          ]);

        const { organizations = [] } = orgsResponse;

        setTemplates(templatesResponse.pipelines);
        setOrganizations(organizations);
        setData(pipelinesResponse.data.pipelines);
        setPagination((p) => ({
          ...p,
          total: pipelinesResponse.data.pagination.total_items,
        }));
      } catch (error) {
        console.error("Failed to fetch initial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []); // Run only on mount

  // ✅ Separate effect for pagination changes
  useEffect(() => {
    // Skip on initial mount (already handled by fetchInitialData)
    if (pagination.page === 1 && pagination.pageSize === 25) {
      return;
    }
    fetchPipelines(false);
  }, [pagination.page, pagination.pageSize]);

  const onSave = async (data: any) => {
    setLoading(true);

    const apiCall = editMode
      ? updatePipelineDefinition(data)
      : createPipelineDefinition(data);

    return apiCall
      .then(() => {
        return fetchPipelines(false);
      })
      .then(() => {
        setLoading(false); // ✅ Reset loading on success
      })
      .catch((error) => {
        setLoading(false); // ✅ Reset loading on error
        throw error; // ✅ Re-throw so modal can handle it
      });
  };

  const onSaveParameters = async (data: Parameter[]) => {
    if (!selectedDefinition) {
      return;
    }

    setLoading(true);

    const formData: PipelineParameterForm = {
      parameters: data,
    };

    return updatePipelineParameters(selectedDefinition.pipeline_id, formData)
      .then(() => {
        fetchPipelines(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      })
      .finally(() => {
        fetchPipelines(false);
      });
  };

  const onDelete = async () => {
    setLoading(true);

    if (!selectedDefinition) {
      return false;
    }

    return deletePipelineDefinition(selectedDefinition.pipeline_id)
      .then(() => {
        setShowDeleteModal(false);
        fetchPipelines(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const onStartPipeline = async (
    stages: StageReference[],
    parameters: ParameterValue[],
    resource_config: ResourceOption
  ) => {
    if (!selectedDefinition) return null;

    setLoading(true);
    return runPipeline(selectedDefinition.pipeline_id, {
      stages: stages.map(({ id }) => id),
      parameters,
      resource_config,
    }).then(({ data, status }) => {
      console.log(status, data);
      setLoading(false);
      router.push(`/kitsa-admin/pipelines/runs`);
    });
  };

  const onSaveRecurringRun = async (data: RecurringRun) => {
    setLoading(true);

    const apiCall = data.id
      ? updateRecurringRun(data)
      : createRecurringRun(data);

    return apiCall
      .then(() => {
        return fetchPipelines(false);
      })
      .then(() => {
        setLoading(false); // ✅ Reset loading on success
      })
      .catch((error) => {
        setLoading(false); // ✅ Reset loading on error
        throw error; // ✅ Re-throw so modal can handle it
      });
  };

  const columns = [
    { label: "ID", accessor: "pipeline_id", sortable: true },
    {
      label: "Name",
      accessor: "pipeline_name",
      sortable: true,
      renderCell: (row: PipelineDefinition, value: string) => (
        <span className="w-40 truncate line-clamp-2" title={value}>
          {value}
        </span>
      ),
    },
    {
      label: "Stages",
      accessor: "stages",
      sortable: false,
      renderCell: (row: Object, value: Array<PipelineStageDefinition>) => (
        <span
          className="w-60 truncate line-clamp-2"
          title={value.map(({ stage_id }) => stage_id).join(",")}
        >
          {value.map(({ stage_id }) => stage_id).join(",")}
        </span>
      ),
    },
    // {
    //   label: "Resource",
    //   accessor: "resource_config",
    //   sortable: false,
    //   renderCell: (row: PipelineDefinition, value: ResourceOption) =>
    //     `cpu: ${value.cpu}, memory: ${value.memory}`,
    // },
    {
      label: "Recurring",
      accessor: "recurring_run",
      renderCell: (row: PipelineDefinition, value: RecurringRun | null) => {
        return (
          <div className="flex items-center gap-2">
            {value ? (
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                {value.schedule_type} ({value.schedule_expression})
              </span>
            ) : (
              <span className="px-2 py-1 border border-dashed border-border text-muted-foreground rounded-full text-xs font-medium">
                No schedule
              </span>
            )}

            <button
              onClick={() => {
                setSelectedDefinition(row);
                setSelectedRecurringRun(value);
                setShowRecurringRunModal(true);
              }}
              className="p-1 hover:text-primary text-primary transition-colors"
              aria-label={value ? "Edit recurring run" : "Add recurring run"}
            >
              {value ? <EditOutlined /> : <PlusOutlined />}
            </button>
          </div>
        );
      },
    },
    {
      label: "Created At",
      accessor: "created_at",
      sortable: true,
      renderCell: (row: Object, value: string) => formatRelativeTime(value),
    },
    {
      label: "Actions",
      accessor: "action",
      renderCell: (row: PipelineDefinition) => (
        <ActionCell
          buttons={[
            {
              icon: <PlaySquareOutlined className="text-green-500" />,
              onClick: () => handlerRunButton(row),
              ariaLabel: "run-pipeline",
            },
            {
              icon: <EditOutlined className="text-primary" />,
              onClick: () => handleEditButton(row),
              ariaLabel: "edit-pipeline-definition",
            },
            {
              icon: <SettingOutlined className="text-yellow-500" />,
              onClick: () => handleConfigure(row),
              ariaLabel: "config-pipeline-params",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => handleDeleteButton(row),
              ariaLabel: "delete-pipeline-definition",
            },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        label="Pipeline Management"
        title="Pipeline Definitions"
        actions={
          <Button
            key="add-new"
            title="New Pipeline"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={handleAddPipeline}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {[
              { name: "Pipelines", href: "/kitsa-admin/pipelines/definitions" },
              { name: "Jobs", href: "/kitsa-admin/pipelines/runs" },
            ].map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${pathname?.startsWith(tab.href)
                      ? "border-b-2 border-primary font-bold text-primary"
                      : "font-semibold text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {tab.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <Table
            id={"pipeline-definitions-table"}
            columns={columns}
            data={data}
            loading={loading}
            filters={filters}
            pagination={pagination}
            searchPlaceholder="search pipeline definitions..."
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>
      </MainCard>
      <PipelineDefinitionModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        definition={selectedDefinition}
        onSave={onSave}
        mode={editMode ? "edit" : "add"}
        templates={templates}
        organizations={organizations}
      />
      <DeletePipelineConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
        }}
        definition={selectedDefinition}
        loading={loading}
        onConfirm={onDelete}
      />
      {!!selectedDefinition && (
        <PipelineParameterModal
          isOpen={showParameterModal}
          onClose={() => setShowParameterModal(false)}
          definition={selectedDefinition}
          onSave={onSaveParameters}
          loading={loading}
          setLoading={setLoading}
        />
      )}
      {!!selectedDefinition && (
        <StartModal
          isOpen={showStartModal}
          onClose={() => {
            setShowStartModal(false);
          }}
          definition={selectedDefinition}
          loading={loading}
          setLoading={setLoading}
          onStart={onStartPipeline}
        />
      )}
      {selectedDefinition && (
        <RecurringRunModal
          isOpen={showRecurringRunModal}
          onClose={() => setShowRecurringRunModal(false)}
          pipeline_id={selectedDefinition.pipeline_id}
          recurringRun={selectedRecurringRun}
          onSave={onSaveRecurringRun}
          mode={selectedRecurringRun ? "edit" : "add"}
        />
      )}
    </>
  );
}
