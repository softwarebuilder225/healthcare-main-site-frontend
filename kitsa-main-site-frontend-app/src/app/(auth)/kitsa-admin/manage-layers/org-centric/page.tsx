"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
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
  const pathname = usePathname();
  const [activeOrganization, setActiveOrganization] = useState<any>(null);

  // Prevent duplicate calls
  const initializeRef = useRef(false);
  const isLoadingRef = useRef(false);

  const FILTERS_STORAGE_KEY = "org-centric-management-table-filters-v2";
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

  // Modal states
  const [selectedOrganization, setSelectedOrganization] = useState<any>(null);
  const [selectedLayerGroup, setSelectedLayerGroup] = useState<any>(null);
  const [selectedOrgName, setSelectedOrgName] = useState<string>("");
  const [isLayerGroupDetailModalOpen, setIsLayerGroupDetailModalOpen] = useState(false);
  const [isOrgLayerGroupsModalOpen, setIsOrgLayerGroupsModalOpen] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [selectedOrgForAdd, setSelectedOrgForAdd] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [data, setData] = useState<OrgWithLayerGroupsResponse[]>([]);
  const [allOrgs, setAllOrgs] = useState<any[]>([]);
  const [allGroups, setAllGroups] = useState<any[]>([]);

  const columns = [
    {
      label: "Org ID",
      accessor: "org_id",
      sortable: true,
    },
    {
      label: "Organization",
      accessor: "org_name",
      sortable: true,
      renderCell: (row: OrgWithLayerGroupsResponse) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">
            {row.org_name || `Organization ${row.org_id}`}
          </span>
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
              ? "bg-primary/10 text-kitsa-navy"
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
            <span className="text-xs text-muted-foreground mt-1">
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
                setIsAddMode(false); // Ensure we're in edit mode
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

  const fetchOrgCentricData = useCallback(
    async (isReset: boolean, filtersToUse?: FilterField[]) => {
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

        console.log("Fetching data with payload:", payload)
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
    [pagination.page, pagination.pageSize]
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
        const [_, orgsData, groupOptions] = await Promise.all([
          fetchOrgCentricData(false),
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
  }, [activeOrganization, fetchOrgCentricData, fetchAllOrgs, fetchAllGroups]);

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
    if (isLoadingRef.current) return; // Prevent duplicate calls

    isLoadingRef.current = true;
    setLoading(true);
    try {
      // Pass the current filters state to ensure we use the latest values
      await fetchOrgCentricData(false, filters);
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
      await fetchOrgCentricData(true, resetFilters);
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

  const handleAddNew = () => {
    // Open the modal in add mode - this will show organization dropdown
    setIsAddMode(true);
    setSelectedOrgForAdd(null);
    setSelectedOrganization(null); // Clear any existing selection
    setIsOrgLayerGroupsModalOpen(true);
  };

  const closeOrgLayerGroupsModal = () => {
    setIsOrgLayerGroupsModalOpen(false);
    setSelectedOrganization(null);
    setIsAddMode(false);
    setSelectedOrgForAdd(null);
  };

  const handleUpdateOrgLayerGroupsAccess = async (selectedLayerGroups: any[]) => {
    setIsSaving(true);
    try {
      const targetOrg = isAddMode ? selectedOrgForAdd : selectedOrganization;
      if (!targetOrg) {
        console.error("No organization selected");
        return;
      }
      const responseData = await updateOrgLayerAccess({
        target_group_ids: selectedLayerGroups.map((group) => group.id),
        target_org_id: targetOrg.org_id || targetOrg.id,
      });
      if (responseData?.status === "success") {
        showSuccessToast(responseData?.message);
        await fetchOrgCentricData(false);
        closeOrgLayerGroupsModal();
      }
    } catch (err: any) {
      console.log(err?.message || "Failed to update organization layer group access");
    } finally {
      setIsSaving(false);
    }
  };

  // Define the Add buttons for the table
  const isAddButtonDisabled =
    !["admin", "superadmin"].includes(activeOrganization?.role) ||
    !activeOrganization?.org_uq_id;

  const tabs = [
    { name: "Group Centric Management", href: "/kitsa-admin/manage-layers/group-centric" },
    { name: "Org Centric Management", href: "/kitsa-admin/manage-layers/org-centric" },
  ];

  return (
    <>
      <PageHeader
        label="Layer Management"
        title="Org-Centric Layers"
        actions={
          <Button
            title="New Layer"
            size="sm"
            startIcon={<PlusOutlined />}
            onClick={handleAddNew}
            disabled={isAddButtonDisabled}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95 disabled:opacity-50"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="border-b border-border/70 mb-2 md:mb-4">
          <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
            {tabs.map((tab) => (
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
      </MainCard>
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
        organization={isAddMode ? selectedOrgForAdd : selectedOrganization}
        isAddMode={isAddMode}
        availableOrgs={allOrgs}
        tableData={data}
        onOrgSelect={setSelectedOrgForAdd}
        isSaving={isSaving}
      />
    </>
  );
}