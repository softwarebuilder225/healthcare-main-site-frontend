"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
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
  GroupWithOrgsResponse,
} from "@/app/api/kitsa-admin/layer";
import { websiteGeneralFilterValues } from "@/app/api/common";
import GroupOrgsAccessModal from "./GroupOrgsAccessModal";
import { convertOrgFilterOptions } from "@/utils";

export default function LayerGroupCentricManagementPage() {
  // Move localStorage reading to useEffect to avoid reading on every render
  const [activeOrganization, setActiveOrganization] = useState<any>(null);

  // Add refs to prevent duplicate calls
  const initializeRef = useRef(false);
  const isLoadingRef = useRef(false);

  const FILTERS_STORAGE_KEY = "layer-group-centric-management-table-filters";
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
      label: "Group ID",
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

  const [data, setData] = useState<GroupWithOrgsResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);

  // Updated columns to match the layer group data structure
  const columns = [
    {
      label: "Group ID",
      accessor: "group_id",
      sortable: true,
    },
    {
      label: "Group Name",
      accessor: "layer_group_name",
      sortable: true,
      renderCell: (row: GroupWithOrgsResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {row.layer_group_name}
          </span>
          <span className="text-sm text-gray-500">
            ID: {row.group_id}
          </span>
        </div>
      ),
    },
    {
      label: "Organizations",
      accessor: "organization_count",
      sortable: true,
      renderCell: (row: GroupWithOrgsResponse) => (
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
      renderCell: (row: GroupWithOrgsResponse) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-[#1890ff]" />,
              onClick: () => {
                setSelectedGroup(row);
                setIsGroupOrgsModalOpen(true);
              },
              ariaLabel: "group-edit",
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

  const [isGroupOrgsModalOpen, setIsGroupOrgsModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupWithOrgsResponse | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize activeOrganization from localStorage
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

  const fetchGroupCentricData = useCallback(async (isReset: boolean) => {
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

      const responseData = await getLayerCentricLayers({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData.groups || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch layer group centric data");
    }
  }, [filters, pagination.page, pagination.pageSize]);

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
      throw err; // Re-throw to handle in calling function
    }
  }, [activeOrganization]);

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
        await Promise.all([fetchGroupCentricData(false), fetchAllOrgs()]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
        isLoadingRef.current = false;
      }
    };

    initializeData();
  }, [activeOrganization, fetchGroupCentricData, fetchAllOrgs]); // Added missing dependencies

  // Handle pagination changes - runs only after initial load and when pagination changes
  useEffect(() => {
    if (isInitialLoad || !activeOrganization || isLoadingRef.current) return;

    const fetchData = async () => {
      isLoadingRef.current = true;
      setLoading(true);
      try {
        await fetchGroupCentricData(false);
      } catch (error) {
        console.log("Error fetching pagination data:", error);
      } finally {
        setLoading(false);
        isLoadingRef.current = false;
      }
    };

    fetchData();
  }, [pagination.page, pagination.pageSize, fetchGroupCentricData]); // Added fetchGroupCentricData to deps

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    if (isLoadingRef.current) return; // Prevent duplicate calls

    isLoadingRef.current = true;
    setLoading(true);
    try {
      await fetchGroupCentricData(false);
    } catch (error) {
      console.log("Error applying filters:", error);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  };

  const handleResetFilters = async () => {
    if (isLoadingRef.current) return; // Prevent duplicate calls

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
      await fetchGroupCentricData(true);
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

  const closeGroupOrgsModal = () => {
    setIsGroupOrgsModalOpen(false);
    setSelectedGroup(null);
  };

  const handleUpdateGroupOrgAccess = async (selectedOrgs: any[]) => {
    if (!selectedGroup) return;

    setIsSaving(true);
    try {
      const responseData = await updateLayerOrgAccess({
        target_group_id: selectedGroup.group_id,
        target_org_ids: selectedOrgs.map((org) => org.id),
      });

      if (responseData?.status === "success") {
        showSuccessToast(responseData?.message);
        setData((prevData) =>
          prevData.map((group) =>
            group.group_id === selectedGroup.group_id
              ? {
                ...group,
                organizations: selectedOrgs,
                organization_count: selectedOrgs?.length || 0,
              }
              : group
          )
        );
        closeGroupOrgsModal();
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to update layer group organization access");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 min-h-0">
      <div className="mb-4 sm:mb-6 flex-shrink-0">
        <h2 className="text-lg font-medium text-gray-800">
          Layer Group Centric Management
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Browse and manage layer groups in the system. View which organizations have
          access to each layer group.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <Table
          id={"management-layer-groups-table"}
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
          searchPlaceholder="Search layer groups..."
        />
      </div>
      <GroupOrgsAccessModal
        isOpen={isGroupOrgsModalOpen}
        onClose={closeGroupOrgsModal}
        onSave={handleUpdateGroupOrgAccess}
        layer={selectedGroup} // Passing group as layer for modal compatibility
        allOrgs={allOrgs}
        isSaving={isSaving}
      />
    </div>
  );
}