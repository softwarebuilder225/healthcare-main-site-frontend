"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { EditOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ChipItems from "@/components/ui/ChipItems";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { showSuccessToast } from "@/components/ui/Toast";
import {
  getOrgCentricLayers,
  OrgWithLayerGroupsResponse,
  updateOrgLayerAccess,
} from "@/app/api/kitsa-admin/layer";
import { websiteGeneralFilterValues } from "@/app/api/common";
import LayerGroupDetailModal from "./LayerGroupDetailModal";
import OrgLayerGroupsAccessModal from "./OrgLayerGroupsAccessModal";
import { FilterField } from "@/types";
import { OrganizationInfo } from "@/types/org";
import { convertOrgFilterOptions } from "@/utils";

export default function OrgCentricManagementPage() {
  const [activeOrganization, setActiveOrganization] = useState<any>(null);

  // Prevent duplicate calls
  const initializeRef = useRef(false);
  const isLoadingRef = useRef(false);

  const FILTERS_STORAGE_KEY = "org-centric-management-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "org_ids",
      label: "Organization ID",
      chipLabel: "Org IDs",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "group_id",
      label: "Layer Group ID",
      chipLabel: "Group ID",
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

  // Modal states
  const [selectedOrganization, setSelectedOrganization] = useState<any>(null);
  const [selectedLayerGroup, setSelectedLayerGroup] = useState<any>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string>("");
  const [isLayerGroupDetailModalOpen, setIsLayerGroupDetailModalOpen] = useState(false);
  const [isOrgLayerGroupsModalOpen, setIsOrgLayerGroupsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [data, setData] = useState<OrgWithLayerGroupsResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  const columns = [
    {
      label: "Organization",
      accessor: "org_name",
      sortable: true,
      renderCell: (row: OrgWithLayerGroupsResponse) => (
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
      renderCell: (row: OrgWithLayerGroupsResponse) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.org_type === "kitsa"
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
      label: "Accessible Layer Groups",
      accessor: "layer_group_count",
      sortable: true,
      renderCell: (row: OrgWithLayerGroupsResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.layer_group_count} {row.layer_group_count === 1 ? "Group" : "Groups"}
          </span>
          {row.layer_groups && row.layer_groups.length > 0 && (
            <div className="mt-1">
              <ChipItems
                size="small"
                items={row.layer_groups.map(
                  (group) => `${group.id}: ${group.layer_group_name}`
                )}
                onChipClick={(item, index) =>
                  handleLayerGroupChipClick(
                    item,
                    index,
                    row.layer_groups,
                    row.org_name || `Organization ${row.org_id}`
                  )
                }
              />
            </div>
          )}
          {row.layer_group_count === 0 && (
            <span className="text-xs text-gray-500 mt-1">
              No layer groups accessible
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Actions",
      accessor: "actions",
      sortable: false,
      renderCell: (row: OrgWithLayerGroupsResponse) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => {
                setSelectedOrganization(row);
                setIsOrgLayerGroupsModalOpen(true);
              },
              ariaLabel: "layer-group-edit",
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

  // Read activeOrganization from localStorage once
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("active-org");
      if (stored) {
        try {
          setActiveOrganization(JSON.parse(stored));
        } catch (e) {
          console.log("Error parsing active organization:", e);
        }
      }
    }
  }, []);

  // Cleanup refs on unmount
  useEffect(() => {
    return () => {
      initializeRef.current = false;
      isLoadingRef.current = false;
    };
  }, []);

  const fetchAllOrgs = useCallback(async () => {
    if (!activeOrganization?.org_uq_id) {
      throw new Error("Active organization ID is required");
    }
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
      throw err;
    }
  }, [activeOrganization]);

  const fetchOrgCentricData = useCallback(
    async (isReset: boolean) => {
      try {
        const payload = isReset
          ? {
            org_id_list: undefined,
            group_id: undefined,
          }
          : {
            org_id_list:
              filters.filter((f) => f.key === "org_ids").length > 0 &&
                Array.isArray(filters.filter((f) => f.key === "org_ids").map((f) => f.value)[0]) &&
                filters.filter((f) => f.key === "org_ids").map((f) => f.value)[0].length > 0
                ? filters.filter((f) => f.key === "org_ids").map((f) => f.value)[0].map((org: any) => org.value)
                : undefined,
            group_id:
              filters
                .filter((f) => f.key === "group_id")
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
        console.log(err?.message || "Failed to fetch org centric data");
      }
    },
    [filters, pagination.page, pagination.pageSize]
  );

  // Initialize data - runs only once when activeOrganization is available
  useEffect(() => {
    if (!activeOrganization || initializeRef.current || isLoadingRef.current) {
      return;
    }

    const initializeData = async () => {
      initializeRef.current = true;
      isLoadingRef.current = true;
      setLoading(true);

      try {
        await Promise.all([fetchOrgCentricData(false), fetchAllOrgs()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
        isLoadingRef.current = false;
      }
    };

    initializeData();
  }, [activeOrganization, fetchOrgCentricData, fetchAllOrgs]);

  // Handle pagination changes - runs only after initial load and when pagination changes
  useEffect(() => {
    if (isInitialLoad || !activeOrganization || isLoadingRef.current) return;

    const fetchData = async () => {
      isLoadingRef.current = true;
      setLoading(true);
      try {
        await fetchOrgCentricData(false);
      } catch (error) {
        console.log("Error fetching pagination data:", error);
      } finally {
        setLoading(false);
        isLoadingRef.current = false;
      }
    };

    fetchData();
  }, [pagination.page, pagination.pageSize, fetchOrgCentricData]);

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    setLoading(true);
    try {
      await fetchOrgCentricData(false);
    } catch (error) {
      console.log("Error applying filters:", error);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  };

  const handleResetFilters = async () => {
    if (isLoadingRef.current) return;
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
    isLoadingRef.current = true;
    setLoading(true);
    try {
      await fetchOrgCentricData(true);
    } catch (error) {
      console.log("Error resetting filters:", error);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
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

  // Handle layer group chip click (for individual layer group details)
  const handleLayerGroupChipClick = (
    item: string,
    index: number,
    layerGroups: any[],
    orgName: string
  ) => {
    const layerGroup = layerGroups[index];
    if (layerGroup) {
      setSelectedLayerGroup(layerGroup);
      setSelectedOrgName(orgName);
      setIsLayerGroupDetailModalOpen(true);
    }
  };

  const closeLayerGroupModal = () => {
    setIsLayerGroupDetailModalOpen(false);
    setSelectedLayerGroup(null);
    setSelectedOrgName("");
  };

  const closeOrgLayerGroupsModal = () => {
    setIsOrgLayerGroupsModalOpen(false);
    setSelectedOrganization(null);
  };

  const handleUpdateOrgLayerGroupsAccess = async (selectedLayerGroups: any[]) => {
    setIsSaving(true);
    try {
      const responseData = await updateOrgLayerAccess({
        target_group_ids: selectedLayerGroups.map((group) => group.id),
        target_org_id: selectedOrganization.org_id,
      });
      if (responseData?.status === "success") {
        showSuccessToast(responseData?.message);
        // Refresh the data after successful update
        await fetchOrgCentricData(false);
        closeOrgLayerGroupsModal();
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to update organization layer group access");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Organization Centric Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage organizations in the system. View which layer groups each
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
      {/* Layer Group Details Modal (Chip click) */}
      <LayerGroupDetailModal
        isOpen={isLayerGroupDetailModalOpen}
        onClose={closeLayerGroupModal}
        layerGroup={selectedLayerGroup}
        organizationName={selectedOrgName}
      />
      <OrgLayerGroupsAccessModal
        isOpen={isOrgLayerGroupsModalOpen}
        onClose={closeOrgLayerGroupsModal}
        onSave={handleUpdateOrgLayerGroupsAccess}
        organization={selectedOrganization}
        isSaving={isSaving}
      />
    </div>
  );
}