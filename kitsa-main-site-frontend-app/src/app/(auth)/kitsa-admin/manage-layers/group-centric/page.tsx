"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EditOutlined, EyeOutlined } from "@ant-design/icons";

import ActionCell from "@/components/ui/table/cell/ActionCell";
import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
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
import GroupDetailModal from "./GroupDetailModal";
import { convertOrgFilterOptions } from "@/utils";

export default function LayerGroupCentricManagementPage() {
  const pathname = usePathname();
  // Move localStorage reading to useEffect to avoid reading on every render
  const [activeOrganization, setActiveOrganization] = useState<any>(null);

  // Add refs to prevent duplicate calls
  const initializeRef = useRef(false);
  const isLoadingRef = useRef(false);

  const FILTERS_STORAGE_KEY = "layer-group-centric-management-table-filters-v2";
  const defaultFilters: FilterField[] = [
    {
      key: "org_ids",
      label: "Organization Name",
      chipLabel: "Org Name",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "group_id",
      label: "Group Name",
      chipLabel: "Group Name",
      type: "select" as const,
      value: "",
      options: [],
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const storedFilters = JSON.parse(stored);
          // Migrate old filter format to new format
          const migratedFilters = storedFilters.map((storedFilter: FilterField) => {
            const defaultFilter = defaultFilters.find(df => df.key === storedFilter.key);
            if (defaultFilter) {
              // If the stored filter type differs from default, use default structure but keep values if compatible
              if (storedFilter.type !== defaultFilter.type) {
                return {
                  ...defaultFilter,
                  value: defaultFilter.type === "autocomplete" ? [] : (defaultFilter.type === "text" || defaultFilter.type === "select" ? "" : defaultFilter.value)
                };
              }
              // Keep stored filter but ensure it has all required properties
              return {
                ...defaultFilter,
                ...storedFilter
              };
            }
            return storedFilter;
          });
          return migratedFilters;
        } catch { }
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<GroupWithOrgsResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [allGroups, setAllGroups] = useState<any[]>([]);

  // Modal states
  const [isGroupOrgsModalOpen, setIsGroupOrgsModalOpen] = useState(false);
  const [isGroupDetailModalOpen, setIsGroupDetailModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupWithOrgsResponse | null>(null);
  const [isSaving, setIsSaving] = useState(false);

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
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">
            {row.layer_group_name}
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
              icon: <EyeOutlined className="text-green-500" />,
              onClick: () => {
                setSelectedGroup(row);
                setIsGroupDetailModalOpen(true);
              },
              ariaLabel: "group-view",
            },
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

  const fetchGroupCentricData = useCallback(async (isReset: boolean, filtersToUse?: FilterField[]) => {
    // Use passed filters or current state filters
    const currentFilters = filtersToUse || filters;

    try {
      const payload = isReset
        ? {
          org_id_list: undefined,
          group_id: undefined,
        }
        : {
          org_id_list:
            currentFilters.filter((f) => f.key === "org_ids").length > 0 &&
              Array.isArray(currentFilters.filter((f) => f.key === "org_ids").map((f) => f.value)[0]) &&
              currentFilters.filter((f) => f.key === "org_ids").map((f) => f.value)[0].length > 0
              ? currentFilters.filter((f) => f.key === "org_ids").map((f) => f.value)[0].map((org: any) => org.value)
              : undefined,
          group_id:
            currentFilters.filter((f) => f.key === "group_id").length > 0 &&
              currentFilters.filter((f) => f.key === "group_id").map((f) => f.value)[0] &&
              currentFilters.filter((f) => f.key === "group_id").map((f) => f.value)[0] !== ""
              ? currentFilters.filter((f) => f.key === "group_id").map((f) => f.value)[0]
              : undefined,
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
  }, [pagination.page, pagination.pageSize]);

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

      setAllOrgs(orgsData);
      return orgsData;
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch organizations.");
      throw err;
    }
  }, [activeOrganization]);

  const fetchAllGroups = useCallback(async () => {
    try {
      const apiParams = {
        module: "all_layer_group_list",
      };
      const response = await websiteGeneralFilterValues(apiParams);

      const groupsData = response?.groups || [];

      // Convert to the format expected by select dropdown
      const groupOptions = groupsData.map((group: any) => ({
        label: group.name,
        value: group.group_id,
      }));

      setAllGroups(groupsData);
      return groupOptions;
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch groups.");
      throw err;
    }
  }, []);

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
        const [_, orgsData, groupOptions] = await Promise.all([
          fetchGroupCentricData(false),
          fetchAllOrgs(),
          fetchAllGroups()
        ]);

        // Update filter options
        setFilters((prev) =>
          prev.map((f) => {
            switch (f.key) {
              case "org_ids":
                return {
                  ...f,
                  options: convertOrgFilterOptions(orgsData, "id"),
                };
              case "group_id":
                return {
                  ...f,
                  options: groupOptions,
                };
              default:
                return f;
            }
          })
        );
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
        isLoadingRef.current = false;
      }
    };

    initializeData();
  }, [activeOrganization, fetchGroupCentricData, fetchAllOrgs, fetchAllGroups]);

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
  }, [pagination.page, pagination.pageSize, fetchGroupCentricData]);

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
      // Pass the current filters state to ensure we use the latest values
      await fetchGroupCentricData(false, filters);
    } catch (error) {
      console.log("Error applying filters:", error);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  };

  const handleResetFilters = async () => {
    if (isLoadingRef.current) return; // Prevent duplicate calls

    const groupOptions = allGroups.map((group: any) => ({
      label: group.name,
      value: group.group_id,
    }));

    const resetFilters = defaultFilters.map((f) => ({
      ...f,
      options:
        f.key === "org_ids"
          ? convertOrgFilterOptions(allOrgs, "id")
          : f.key === "group_id"
            ? groupOptions
            : f.options,
    }));

    setFilters(resetFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }

    isLoadingRef.current = true;
    setLoading(true);
    try {
      await fetchGroupCentricData(true, resetFilters);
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

  const closeGroupDetailModal = () => {
    setIsGroupDetailModalOpen(false);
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

  const tabs = [
    { name: "Group Centric Management", href: "/kitsa-admin/manage-layers/group-centric" },
    { name: "Org Centric Management", href: "/kitsa-admin/manage-layers/org-centric" },
  ];

  return (
    <>
      <PageHeader label="Layer Management" title="Group-Centric Layers" />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
              <Link key={tab.name} href={tab.href}>
                <span
                  className={`relative inline-flex h-10 shrink-0 items-center px-1 text-sm transition-colors cursor-pointer ${
                    pathname?.startsWith(tab.href)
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
      </MainCard>

      {/* Group Detail Modal (Eye button) */}
      <GroupDetailModal
        isOpen={isGroupDetailModalOpen}
        onClose={closeGroupDetailModal}
        group={selectedGroup}
      />

      <GroupOrgsAccessModal
        isOpen={isGroupOrgsModalOpen}
        onClose={closeGroupOrgsModal}
        onSave={handleUpdateGroupOrgAccess}
        layerGroup={selectedGroup}
        allOrgs={allOrgs}
        isSaving={isSaving}
      />
    </>
  );
}