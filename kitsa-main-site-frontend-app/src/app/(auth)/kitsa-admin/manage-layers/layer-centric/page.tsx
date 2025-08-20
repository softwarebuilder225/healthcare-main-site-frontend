"use client";
import React, { useEffect, useState } from "react";
import { EditOutlined } from "@ant-design/icons";

import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";
import ChipItems from "@/components/ui/ChipItems";
import { showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { OrganizationInfo } from "@/types/org";
import {
  getLayerCentricLayers,
  updateLayerOrgAccess,
  LayerWithOrgsResponse,
} from "@/app/api/kitsa-admin/layer";
import { websiteGeneralFilterValues } from "@/app/api/common";
import LayerOrgsAccessModal from "./LayerOrgsAccessModal";
import { convertOrgFilterOptions } from "@/utils";

export default function LayerCentricManagementPage() {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "layer-centric-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "is_public",
      label: "Layer Type",
      chipLabel: "Layer Type",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Public Layers",
          value: "public",
        },
        {
          label: "Private Layers",
          value: "private",
        },
      ],
    },
    {
      key: "org_ids",
      label: "Organization ID",
      chipLabel: "Org IDs",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "layer_id",
      label: "Layer ID",
      chipLabel: "Layer ID",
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

  const [data, setData] = useState<LayerWithOrgsResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  // Updated columns to match the layer data structure
  const columns = [
    {
      label: "Layer ID",
      accessor: "id",
      sortable: true,
    },
    {
      label: "Layer Name & Configuration",
      accessor: "name",
      sortable: true,
      renderCell: (row: LayerWithOrgsResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.name} {row.l1_v_label && `(${row.l1_name}:${row.l1_v_label})`}
          </span>
          {/* Show the specific configuration for this layer variant */}
          <div className="text-xs space-y-1">
            {row.l2_v_label && (
              <div className="bg-green-50 px-2 py-1 rounded">
                <span className="font-medium text-green-800">
                  {row.l2_name}:
                </span>
                <span className="text-green-700 ml-1">{row.l2_v_label}</span>
              </div>
            )}
            {row.l3_v_label && (
              <div className="bg-purple-50 px-2 py-1 rounded">
                <span className="font-medium text-purple-800">
                  {row.l3_name}:
                </span>
                <span className="text-purple-700 ml-1">{row.l3_v_label}</span>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      label: "Status",
      accessor: "is_public",
      sortable: true,
      renderCell: (row: LayerWithOrgsResponse) => (
        <div className="flex flex-col gap-1">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              row.is_public
                ? "bg-green-100 text-green-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {row.is_public ? "Public" : "Private"}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              row.is_active
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {row.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      ),
    },
    {
      label: "Organizations",
      accessor: "organization_count",
      sortable: true,
      renderCell: (row: LayerWithOrgsResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.organization_count}{" "}
            {row.organization_count === 1 ? "Organization" : "Organizations"}
          </span>
          {row.organizations.length > 0 && (
            <ChipItems
              size="small"
              items={row.organizations
                .map((org) => org.name)
                .filter((name): name is string => name !== undefined)}
            />
          )}
        </div>
      ),
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: LayerWithOrgsResponse) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => {
                setSelectedLayer(row);
                setIsLayerOrgsModalOpen(true);
              },
              ariaLabel: "layer-edit",
            },
          ]}
        />
      ),
    },
  ];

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

  const [isLayerOrgsModalOpen, setIsLayerOrgsModalOpen] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchLayerCentricData(false), fetchAllOrgs()]);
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
      await fetchLayerCentricData(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchAllOrgs = async () => {
    try {
      // Ensure all required parameters are valid
      if (!activeOrganization?.org_uq_id) {
        throw new Error("Active organization ID is required");
      }

      const apiParams = {
        kitsa_admin: ["admin", "superadmin"].includes(activeOrganization.role),
        module: "user_management",
      };
      const response = await websiteGeneralFilterValues(apiParams);

      const orgsData: OrganizationInfo[] = response?.organizations || [];

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org_ids":
              return {
                ...f,
                options: convertOrgFilterOptions(orgsData),
              };
            default:
              return f;
          }
        })
      );
      setAllOrgs(orgsData);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
    }
  };

  const fetchLayerCentricData = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            is_public: undefined,
            org_id: undefined,
            layer_id: undefined,
          }
        : {
            is_public:
              filters.filter((f) => f.key === "is_public").length > 0 &&
              filters
                .filter((f) => f.key === "is_public")
                .map((f) => f.value)[0] !== ""
                ? filters
                    .filter((f) => f.key === "is_public")
                    .map((f) => f.value)[0] === "public"
                  ? true
                  : false
                : undefined,
            org_id:
              filters
                .filter((f) => f.key === "org_id")
                .map((f) => f.value)[0] || undefined,
            layer_id:
              filters
                .filter((f) => f.key === "layer_id")
                .map((f) => f.value)[0] || undefined,
          };

      const responseData = await getLayerCentricLayers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.layers || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch layer centric data");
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
    await fetchLayerCentricData(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        options:
          f.key === "org_ids" ? convertOrgFilterOptions(allOrgs) : f.options,
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchLayerCentricData(true);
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

  const handleSearch = (searchValue: string) => {
    setSearch(searchValue);
  };

  const closeLayerOrgsModal = () => {
    setIsLayerOrgsModalOpen(false);
    setSelectedLayer(null);
  };

  const handleUpdateLayerOrgAccess = async (selectedOrgs: any[]) => {
    setIsSaving(true);
    try {
      const responseData = await updateLayerOrgAccess({
        target_layer_id: selectedLayer.id,
        target_org_ids: selectedOrgs.map((org) => org.id),
      });
      if (responseData?.status === "success") {
        showSuccessToast(responseData?.message);
        setData((prevData) =>
          prevData.map((layer) =>
            layer.id === selectedLayer.id
              ? {
                  ...layer,
                  organizations: selectedOrgs,
                  organization_count: selectedOrgs?.length || 0,
                }
              : layer
          )
        );
        closeLayerOrgsModal();
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to update layer organization access");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      {" "}
      {/* min-h-0 prevents flex overflow */}
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Layer Centric Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage layers in the system. View which organizations have
          access to each layer.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <Table
          id={"management-layers-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={handleSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          searchPlaceholder="Search layers..."
        />
      </div>
      <LayerOrgsAccessModal
        isOpen={isLayerOrgsModalOpen}
        onClose={closeLayerOrgsModal}
        onSave={handleUpdateLayerOrgAccess}
        layer={selectedLayer}
        allOrgs={allOrgs}
        isSaving={isSaving}
      />
    </div>
  );
}
