"use client";
import React, { useEffect, useState } from "react";
import { EditOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ChipItems from "@/components/ui/ChipItems";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showSuccessToast } from "@/components/ui/Toast";
import {
  getOrgCentricLayers,
  OrgWithLayersResponse,
  updateOrgLayerAccess,
} from "@/app/api/kitsa-admin/layer";
import { websiteGeneralFilterValues } from "@/app/api/common";
import LayerDetailModal from "./LayerDetailModal";
import OrgLayersAccessModal from "./OrgLayersAccessModal";
import { FilterField } from "@/types";
import { OrganizationInfo } from "@/types/org";
import { convertOrgFilterOptions } from "@/utils";

export default function OrgCentricManagementPage() {
  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "org-centric-management-table-filters";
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

  // Modal states
  const [selectedOrganization, setSelectedOrganization] = useState<any>(null);

  const [selectedLayer, setSelectedLayer] = useState<any>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string>("");
  const [isLayerDetailModalOpen, setIsLayerDetailModalOpen] = useState(false);

  const [isOrgLayersModalOpen, setIsOrgLayersModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [data, setData] = useState<OrgWithLayersResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  // Updated columns to match the organization data structure
  const columns = [
    {
      label: "Organization",
      accessor: "org_name",
      sortable: true,
      renderCell: (row: OrgWithLayersResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.org_name || `Organization ${row.org_id}`}
          </span>
          <span className="text-xs text-gray-500">ID: {row.org_id}</span>
          {row.org_uq_id && (
            <span className="text-xs text-gray-500">UUID: {row.org_uq_id}</span>
          )}
        </div>
      ),
    },
    {
      label: "Organization Type",
      accessor: "org_type",
      sortable: true,
      renderCell: (row: OrgWithLayersResponse) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.org_type === "kitsa"
              ? "bg-orange-100 text-orange-800"
              : row.org_type === "company"
              ? "bg-blue-100 text-blue-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {row.org_type || "Unknown"}
        </span>
      ),
    },
    {
      label: "Accessible Layers",
      accessor: "layer_count",
      sortable: true,
      renderCell: (row: OrgWithLayersResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.layer_count} {row.layer_count === 1 ? "Layer" : "Layers"}
          </span>
          {row.layers && row.layers.length > 0 && (
            <div className="mt-1">
              <ChipItems
                size="small"
                items={row.layers.map(
                  (layer) =>
                    `${layer.id} ${layer.name}${
                      layer.l1_v_label
                        ? ` (${layer.l1_name}:${layer.l1_v_label})`
                        : ""
                    }`
                )}
                onChipClick={(item, index) =>
                  handleLayerChipClick(
                    item,
                    index,
                    row.layers,
                    row.org_name || `Organization ${row.org_id}`
                  )
                }
              />
            </div>
          )}
          {row.layer_count === 0 && (
            <span className="text-xs text-gray-500 mt-1">
              No layers accessible
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: OrgWithLayersResponse) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => {
                setSelectedOrganization(row);
                setIsOrgLayersModalOpen(true);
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchOrgCentricData(false), fetchAllOrgs()]);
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
      await fetchOrgCentricData(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchAllOrgs = async () => {
    try {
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

  const fetchOrgCentricData = async (isReset: boolean) => {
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

      const responseData = await getOrgCentricLayers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.orgs || []);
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
    await fetchOrgCentricData(false);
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
    await fetchOrgCentricData(true);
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

  // Handle layer chip click (for individual layer details)
  const handleLayerChipClick = (
    item: string,
    index: number,
    layers: any[],
    orgName: string
  ) => {
    const layer = layers[index];
    if (layer) {
      setSelectedLayer(layer);
      setSelectedOrgName(orgName);
      setIsLayerDetailModalOpen(true);
    }
  };

  const closeLayerModal = () => {
    setIsLayerDetailModalOpen(false);
    setSelectedLayer(null);
    setSelectedOrgName("");
  };

  const closeOrgLayersModal = () => {
    setIsOrgLayersModalOpen(false);
    setSelectedOrganization(null);
  };

  const handleUpdateOrgLayersAccess = async (selectedLayers: any[]) => {
    console.log("selectedLayers......................", selectedLayers);
    setIsSaving(true);
    try {
      const responseData = await updateOrgLayerAccess({
        target_layer_ids: selectedLayers.map((layer) => layer.id),
        target_org_id: selectedOrganization.org_id,
      });
      if (responseData?.status === "success") {
        showSuccessToast(responseData?.message);
        // setData((prevData) =>
        //   prevData.map((layer) =>
        //     layer.id === selectedLayer.id
        //       ? {
        //           ...layer,
        //           organizations: selectedOrgs,
        //           organization_count: selectedOrgs?.length || 0,
        //         }
        //       : layer
        //   )
        // );
        closeOrgLayersModal();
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
          Organization Centric Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage organizations in the system. View which layers each
          organization has access to.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <Table
          id={"management-orgs-table"}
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
          searchPlaceholder="Search organizations..."
        />
      </div>
      {/* Layer Details Modal (Chip click) */}
      <LayerDetailModal
        isOpen={isLayerDetailModalOpen}
        onClose={closeLayerModal}
        layer={selectedLayer}
        organizationName={selectedOrgName}
      />
      <OrgLayersAccessModal
        isOpen={isOrgLayersModalOpen}
        onClose={closeOrgLayersModal}
        onSave={handleUpdateOrgLayersAccess}
        organization={selectedOrganization}
        isSaving={isSaving}
      />
    </div>
  );
}
