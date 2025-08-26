"use client";
import React, { useEffect, useState } from "react";

import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { claimSitesUpdate } from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { siteCurationDashboard } from "@/app/api/kitsa-admin/site-curation/index";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import ChipItems from "@/components/ui/ChipItems";
import { LinkOutlined } from "@ant-design/icons";
import Chip from "@/components/ui/Chip";

const ExpandedRow = ({ row }: { row: any }) => {
  const { statistics } = row;
  return (
    <div className="flex flex-row px-16 py-5 justify-between">
      <div className="flex flex-row gap-4 w-full">
        {row?.latitude && row?.longitude && (
          <div className="flex flex-col gap-2 w-1/2">
            <h3 className="text-body-sm font-semibold text-[#262626]">
              Coordinates
            </h3>
            Latitude: {row?.latitude}, Longitude: {row?.longitude}
          </div>
        )}
        <div className="flex flex-col gap-2 w-1/3">
          <h3 className="text-body-sm font-semibold text-[#262626]">
            Organization Association
          </h3>
          {row.organizations && row.organizations.length > 0 ? (
            <ChipItems
              items={row.organizations.map(
                (organization: any) => organization.org_name
              )}
              chipColor="warning"
            />
          ) : (
            <>N/A</>
          )}
        </div>
        <div className="flex flex-col gap-2 w-1/3">
          <h3 className="text-body-sm font-semibold text-[#262626]">
            EHR Connected
          </h3>
          <div>
            <Chip
              label={row?.is_ehr_connected ? "Yes" : "No"}
              status={row?.is_ehr_connected ? "tag" : "tag1"}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function KitsaAdminSiteCurationMainPage() {
  const FILTERS_STORAGE_KEY = "site-curation-main-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "action_type",
      label: "Action Type",
      chipLabel: "Action Type",
      type: "select" as const,
      value: "",
      options: [
        {
          label: "Created",
          value: "CREATED",
        },
        {
          label: "Deleted",
          value: "DELETED",
        },
        {
          label: "Merged",
          value: "MERGED",
        },
        {
          label: "Updated",
          value: "UPDATED",
        },
      ],
    },
    {
      key: "site_name",
      label: "Site Name",
      chipLabel: "Site Name",
      type: "text" as const,
      value: "",
    },
    {
      key: "profile_id",
      label: "Profile ID",
      chipLabel: "Profile ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "search",
      label: "Search",
      chipLabel: "Search",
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

  const [data, setData] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});

  const columns = [
    {
      label: "Site ID",
      accessor: "site_id",
      sortable: true,
    },
    // {
    //   label: "Profile ID",
    //   accessor: "profile_id",
    //   sortable: true,
    // },
    {
      label: "Site Name",
      accessor: "site_name",
      sortable: true,
      width: "250px",
    },
    {
      label: "Location",
      accessor: "location",
      sortable: true,
      renderCell: (row: any) => (
        <>
          {row?.address || ""}{" "}
          {[row?.city, row?.state, row?.zip].filter(Boolean).join(", ")}{" "}
          {row?.country || ""}
        </>
      ),
    },
    {
      label: "Verified Status",
      accessor: "is_verified",
      renderCell: (row: any) => (
        <Chip
          label={row?.is_verified ? "Verified" : "Unverified"}
          status={row?.is_verified ? "tag" : "tag1"}
        />
      ),
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={claimSitesUpdate}
          buildPayload={(row: any, tags: any) => ({
            claim_site_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          value={row.tags}
        />
      ),
      width: "250px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={claimSitesUpdate}
          buildPayload={(row, notes) => ({
            claim_site_id: row.id,
            notes: notes,
          })}
        />
      ),
      sortable: true,
      width: "250px",
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: any) => {
        return (
          <ActionCell
            buttons={[
              {
                icon: <LinkOutlined className="text-blue-500" />,
                onClick: () => {},
                ariaLabel: "Merge with other sites",
                title: "Merge with other sites",
              },
            ]}
          />
        );
      },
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

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSiteCurations(false)]);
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
      await fetchSiteCurations(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteCurations = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            action_type: "",
            search: "",
            site_name: "",
            profile_id: "",
          }
        : {
            action_type:
              filters
                .filter((f) => f.key === "action_type")
                .map((f) => f.value)[0] || "",
            search:
              filters
                .filter((f) => f.key === "search")
                .map((f) => f.value)[0] || "",
            site_name:
              filters
                .filter((f) => f.key === "site_name")
                .map((f) => f.value)[0] || "",
            profile_id:
              filters
                .filter((f) => f.key === "profile_id")
                .map((f) => f.value)[0] || "",
          };

      const responseData = await siteCurationDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.masters || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch site curations");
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
    await fetchSiteCurations(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSiteCurations(true);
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

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    setSelectedRows(newSelectedRows);
  };

  const menuItems = [
    {
      id: "update",
      label: "Update",
      buttonType: "primary" as const,
      onClick: () => {},
    },
    {
      id: "delete",
      label: "Delete",
      buttonType: "primary" as const,
      onClick: () => {},
    },
  ];

  // Define the buttons for the table
  const tableButtons = [
    {
      type: "ActionButton",
      title: "Actions",
      menuItems: menuItems,
      defaultSelected: "add-user",
    },
  ];

  return (
    <div className="flex-1 min-h-0">
      <Table
        id={"site-curation-main-table"}
        columns={columns}
        data={data}
        loading={loading}
        filters={filters}
        buttons={tableButtons}
        pagination={pagination}
        searchPlaceholder="Search..."
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
        expandableRows={true}
        renderExpandedRow={(row) => <ExpandedRow row={row} />}
        selectableRows={true}
        selectedRows={selectedRows}
        onRowSelectionChange={handleRowSelectionChange}
      />
    </div>
  );
}
