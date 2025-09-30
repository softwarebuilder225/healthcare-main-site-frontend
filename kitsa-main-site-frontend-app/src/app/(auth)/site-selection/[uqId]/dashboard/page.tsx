"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import ChipItems from "@/components/ui/ChipItems";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { agenticPlatformGeneralFilterValues } from "@/app/api/common";
import {
  // TODO: Replace these with site selection APIs when ready
  updateProtocolSection as updateSiteSelectionSite,
  deleteProtocolSection as deleteSiteSelectionSite,
} from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";
import ConfirmModal from "@/components/ui/ConfirmModal";
import StatusCell from "@/components/ui/table/cell/StatusCell";

// Import the JSON data
import siteSelectionData from "./my_site_selection_sites.json";

const ExpandedRow = ({ row }: { row: any }) => {
  const { site } = row;
  const { statistics } = site;
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {statistics.conditions && statistics.conditions.length > 0 && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Conditions
            </h3>
            <ChipItems items={statistics.conditions} size="small" />
          </div>
        )}
        {statistics.sponsors && statistics.sponsors.length > 0 && (
          <div className="flex flex-col gap-2 w-1/3">
            <h3 className="text-body-sm font-semibold text-secondary-900">
              Sponsors
            </h3>
            <ChipItems
              items={statistics.sponsors}
              size="small"
              chipColor="warning"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default function SiteSelectionDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const siteSelectionId = params.uqId as string;

  const FILTERS_STORAGE_KEY = "site-selection-dashboard-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "select" as const,
      value: [],
      options: [
        { label: "In Progress", value: "in_progress" },
        { label: "Qualified", value: "qualified" },
        { label: "Disqualified", value: "disqualified" },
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
    {
      key: "location",
      label: "Location",
      chipLabel: "Location",
      type: "text" as const,
      value: "",
    },
    {
      key: "sponsors",
      label: "Sponsors",
      chipLabel: "Sponsors",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "autocomplete" as const,
      value: [],
      options: [],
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

  const [sites, setSites] = useState<any[]>([]);
  const [showDeleteMultipleModal, setShowDeleteMultipleModal] = useState(false);
  const [isDeletingMultiple, setIsDeletingMultiple] = useState(false);

  // Statistics from JSON data
  const [statistics, setStatistics] = useState({
    totalSites: 0,
    inProgress: 0,
    qualified: 0,
    disqualified: 0,
  });

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize, page: 1 })),
  });
  const [search, setSearch] = useState("");

  const columns = [
    {
      label: "Sites",
      accessor: "site.name",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <SiteDetailCell
          row={row}
          onViewDetails={() => {
            router.push(
              `/s/${row.site.profile_id || row.site.id}`
            );
          }}
        />
      ),
      sortable: true,
      width: "40%",
      searchable_columns: [
        "site.name",
        "site.profile_id",
        "site.location.city",
        "site.location.state",
        "site.location.zip",
      ],
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => {
        return (
          <StatusCell
            availableStatus={[
              { label: "In Progress", value: "in_progress" },
              { label: "Qualified", value: "qualified" },
              { label: "Disqualified", value: "disqualified" },
            ]}
            row={row}
            readonly={true}
          />
        );
      },
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: any,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={updateSiteSelectionSite}
          buildPayload={(row: any, tags: any) => ({
            // TODO: Update payload structure for site selection API
            protocol_id: siteSelectionId,
            section_id: row.id,
            tags: tags,
          })}
          tagOptions={filters.find(f => f.key === 'tags')?.options?.map(option => option.value) || []}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
      width: "200px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (
        row: any,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <NoteCell
          row={row}
          value={value}
          api={updateSiteSelectionSite}
          buildPayload={(row: any, notes) => ({
            // TODO: Update payload structure for site selection API
            protocol_id: siteSelectionId,
            section_id: row.id,
            notes,
          })}
          onSave={onEdit}
        />
      ),
      sortable: true,
      width: "300px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: <Icon icon="mdi:chart-line" width="20" height="20" />,
              onClick: () => {
                // router.push(
                //   `/site-selection/${siteSelectionId}/section/${row.id}/feasibility`
                // );
                console.log("Feasibility clicked");
              },
              ariaLabel: "feasibility-analysis",
              title: "Feasibility",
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
          loadSiteSelectionData(),
          fetchSiteSelectionDetails(),
          fetchFilterValues(),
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

  // Handle filter, search, and pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await loadSiteSelectionData();
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize, search]);

  const buildFilterParams = () => {
    const params: any = {
      page: pagination.page,
      page_size: pagination.pageSize,
      search,
    };

    filters.forEach((filter) => {
      if (filter.value) {
        if (Array.isArray(filter.value) && filter.value.length > 0) {
          params[filter.key] = filter.value.map((v: any) => v.value || v).join(',');
        } else if (typeof filter.value === 'string' && filter.value.trim()) {
          params[filter.key] = filter.value.trim();
        }
      }
    });

    return params;
  };

  const loadSiteSelectionData = async () => {
    try {
      // TODO: Replace with actual site selection API call when ready
      // const responseData = await filterSiteSelectionSites(buildFilterParams());

      // Using JSON data for now
      const responseData = siteSelectionData;

      // Apply client-side filtering for demonstration
      let filteredSites = responseData.sites || [];

      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        filteredSites = filteredSites.filter((site: any) =>
          site.site?.name?.toLowerCase().includes(searchLower) ||
          site.site?.profile_id?.toLowerCase().includes(searchLower) ||
          site.site?.location?.city?.toLowerCase().includes(searchLower) ||
          site.site?.location?.state?.toLowerCase().includes(searchLower) ||
          site.site?.location?.zip?.toLowerCase().includes(searchLower)
        );
      }

      // Apply filters
      filters.forEach((filter) => {
        if (filter.value) {
          if (filter.key === 'facility_name' && typeof filter.value === 'string' && filter.value.trim()) {
            const searchValue = filter.value.toLowerCase();
            filteredSites = filteredSites.filter((site: any) =>
              site.site?.name?.toLowerCase().includes(searchValue)
            );
          } else if (filter.key === 'status' && Array.isArray(filter.value) && filter.value.length > 0) {
            const statusValues = filter.value.map((v: any) => v.value || v);
            filteredSites = filteredSites.filter((site: any) =>
              statusValues.includes(site.status)
            );
          } else if (filter.key === 'location' && typeof filter.value === 'string' && filter.value.trim()) {
            const locationValue = filter.value.toLowerCase();
            filteredSites = filteredSites.filter((site: any) =>
              site.site?.location?.city?.toLowerCase().includes(locationValue) ||
              site.site?.location?.state?.toLowerCase().includes(locationValue) ||
              site.site?.location?.zip?.toLowerCase().includes(locationValue)
            );
          }
          // Add more filter logic as needed
        }
      });

      setSites(filteredSites);
      setPagination((p) => ({
        ...p,
        total: filteredSites.length,
      }));

      // Set statistics from JSON data
      setStatistics({
        totalSites: responseData.statistics.total_sites,
        inProgress: responseData.statistics.inprogress_sites,
        qualified: responseData.statistics.qualified_sites,
        disqualified: responseData.statistics.disqualified_sites,
      });

    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load site selection data");
    }
  };

  const fetchSiteSelectionDetails = async () => {
    try {
      // TODO: Replace with actual site selection detail API when ready
      // const details = await siteSelectionDetail(parseInt(siteSelectionId));
      // setSiteSelectionDetails(details);
    } catch (err: any) {
      console.log("Error fetching site selection details:", err?.message);
    }
  };

  const fetchFilterValues = async () => {
    try {
      // TODO: Update module name for site selection when API is ready
      const { tags = [], status = [], sponsors = [], conditions = [] } =
        await agenticPlatformGeneralFilterValues({
          module: "site_selection_dashboard", // Updated module name
          protocol_id: parseInt(siteSelectionId),
        });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(tags),
              };
            case "sponsors":
              return {
                ...f,
                options: convertSingleOptions(sponsors),
              };
            case "conditions":
              return {
                ...f,
                options: convertSingleOptions(conditions),
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setPagination(p => ({ ...p, page: 1 })); // Reset to first page
    setLoading(true);
    await loadSiteSelectionData();
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    setSearch("");
    setPagination(p => ({ ...p, page: 1 })); // Reset to first page
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await loadSiteSelectionData();
    setLoading(false);
  };

  const handleRemoveFilter = async (key: string) => {
    const newFilters = filters.map((f) =>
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
    );
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }

    // Auto-apply filter changes
    setLoading(true);
    await loadSiteSelectionData();
    setLoading(false);
  };

  const [actionLoading, setActionLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);

  const confirmDeleteMultipleSites = async () => {
    const selectedSiteIds = Object.keys(selectedRows)
      .filter((key) => selectedRows[Number(key)])
      .map(id => parseInt(id));

    if (selectedSiteIds.length === 0) return;

    setIsDeletingMultiple(true);
    try {
      // TODO: Replace with batch delete API when ready
      await Promise.all(
        selectedSiteIds.map(siteId =>
          deleteSiteSelectionSite(parseInt(siteSelectionId), siteId)
        )
      );

      const deletedSites = sites.filter(site => selectedSiteIds.includes(site.id));

      setSites((prev) =>
        prev.filter((site: any) => !selectedSiteIds.includes(site.id))
      );

      // Update statistics
      const statusCounts = deletedSites.reduce((acc, site) => {
        acc[site.status] = (acc[site.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      setStatistics(prev => ({
        totalSites: prev.totalSites - selectedSiteIds.length,
        inProgress: prev.inProgress - (statusCounts.in_progress || 0),
        qualified: prev.qualified - (statusCounts.qualified || 0),
        disqualified: prev.disqualified - (statusCounts.disqualified || 0),
      }));

      setSelectedRows({});
      showSuccessToast(`Successfully deleted ${selectedSiteIds.length} site(s).`);
    } catch (error: any) {
      showErrorToast(error?.message || "Failed to delete sites.");
    } finally {
      setIsDeletingMultiple(false);
      setShowDeleteMultipleModal(false);
    }
  };

  const selectedSiteCount = Object.values(selectedRows).filter(Boolean).length;

  const menuItems = [
    {
      id: "add-site",
      label: "Add Site",
      buttonType: "primary" as const,
      onClick: () => {
        setLoadingActionId("add-site");
        setActionLoading(true);
        // router.push(`/site-selection/${siteSelectionId}/section/new`);
      },
    },
    {
      id: "edit-trial",
      label: "Edit Trial",
      buttonType: "primary" as const,
      onClick: () => {
        setLoadingActionId("edit-trial");
        setActionLoading(true);
        router.push(`/site-selection/${siteSelectionId}`);
      },
    },
    {
      id: "delete-sites",
      label: `Delete Sites (${selectedSiteCount})`,
      buttonType: "primary" as const,
      onClick: () => setShowDeleteMultipleModal(true),
      disabled: selectedSiteCount < 1,
    },
  ];

  const tableButtons = [
    {
      onClick: () => { },
      ariaLabel: "site-agent",
      title: "Site Agent",
      variant: "secondary" as const,
    },
    {
      type: "ActionButton",
      title: "Actions",
      menuItems: menuItems,
      defaultSelected: "add-site",
      isLoading: actionLoading,
      loadingButtonId: loadingActionId,
    },
  ];

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    setSelectedRows(newSelectedRows);
  };

  const handleRowEdit = (editedRow: any) => {
    setSites(prev =>
      prev.map(site =>
        site.id === editedRow.id ? { ...site, ...editedRow } : site
      )
    );
  };

  const breadcrumbLinks = [
    { title: "Site Selection", to: "/site-selection" },
    {
      title: "Dashboard",
    },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          links={breadcrumbLinks}
          heading="Site Selection Dashboard"
        />

        {/* Trial Header Section with Statistics */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* Statistics Cards */}
          <div className="col-span-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-bold text-blue-600">
                  {statistics.totalSites}
                </div>
                <div className="text-sm text-blue-600 font-medium">
                  Total Sites
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-bold text-yellow-600">
                  {statistics.inProgress}
                </div>
                <div className="text-sm text-yellow-600 font-medium">
                  In Progress
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-bold text-green-600">
                  {statistics.qualified}
                </div>
                <div className="text-sm text-green-600 font-medium">
                  Qualified
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <div className="text-2xl font-bold text-red-600">
                  {statistics.disqualified}
                </div>
                <div className="text-sm text-red-600 font-medium">
                  Disqualified
                </div>
              </div>
            </div>
          </div>
        </div>

        <Table
          id={"site-selection-dashboard-table"}
          columns={columns}
          data={sites}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          buttons={tableButtons}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          selectableRows={true}
          selectedRows={selectedRows}
          onRowSelectionChange={handleRowSelectionChange}
          onEditCell={handleRowEdit}
          expandableRows={true}
          renderExpandedRow={(row) => <ExpandedRow row={row} />}
        />
      </MainCard>

      {/* Delete Multiple Sites Modal */}
      <ConfirmModal
        isOpen={showDeleteMultipleModal}
        onClose={() => setShowDeleteMultipleModal(false)}
        title="Confirm Site Deletion"
        description={
          selectedSiteCount === 1
            ? `Are you sure you want to delete 1 selected site? This action cannot be undone.`
            : `Are you sure you want to delete ${selectedSiteCount} selected sites? This action cannot be undone.`
        }
        loading={isDeletingMultiple}
        onConfirm={confirmDeleteMultipleSites}
      />
    </div>
  );
}
