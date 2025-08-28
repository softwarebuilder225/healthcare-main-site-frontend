"use client";
import React, { useEffect, useState } from "react";

import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

import { FilterField } from "@/types";
import { claimSitesUpdate } from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { getPendingCurationItems } from "@/app/api/kitsa-admin/site-curation/index";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";

export default function SiteCurationApprovalPage() {
  const FILTERS_STORAGE_KEY = "site-curation-approval-table-filters";

  const [actionTypes, setActionTypes] = useState<any[]>([
    {
      label: "CREATED",
      value: "CREATED",
    },
    {
      label: "DELETED",
      value: "DELETED",
    },
    {
      label: "MERGED",
      value: "MERGED",
    },
    {
      label: "UPDATED",
      value: "UPDATED",
    },
  ]);

  const defaultFilters: FilterField[] = [
    {
      key: "kitsa_id",
      label: "Kitsa ID",
      chipLabel: "Kitsa ID",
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
  const [filteredData, setFilteredData] = useState<any[]>([]);

  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});

  const columns = [
    {
      label: "Site ID",
      accessor: "site_id",
      sortable: true,
    },
    {
      label: "Kitsa ID",
      accessor: "kitsa_id",
      sortable: true,
    },
    {
      label: "Profile ID",
      accessor: "profile_id",
      sortable: true,
    },
    {
      label: "Site Name",
      accessor: "current_name",
      sortable: true,
      width: "250px",
    },
    {
      label: "Location",
      accessor: "location",
      renderCell: (row: any) => (
        <>
          {row?.current_address || ""}{" "}
          {[row?.current_city, row?.current_state, row?.current_zip]
            .filter(Boolean)
            .join(", ")}{" "}
          {row?.current_country || ""}
        </>
      ),
    },
    {
      label: "Change Reason",
      accessor: "change_reason",
      sortable: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <Chip label={row?.status} status={row?.status} />
      ),
      sortable: true,
    },
    {
      label: "Tags",
      accessor: "tags",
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
      width: "250px",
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
        await Promise.all([fetchPendingSiteCurations(false)]);
      } catch (error) {
        console.log("Error initializing data: " + error);
      } finally {
        setLoading(false);
        setIsInitialLoad(false);
      }
    };

    initializeData();
  }, []);

  useEffect(() => {
    setSelectedRows({});
  }, [filteredData.length]);

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchPendingSiteCurations(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchPendingSiteCurations = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            kitsa_id: "",
            profile_id: "",
          }
        : {
            kitsa_id:
              filters
                .filter((f) => f.key === "kitsa_id")
                .map((f) => f.value)[0] || "",
            profile_id:
              filters
                .filter((f) => f.key === "profile_id")
                .map((f) => f.value)[0] || "",
          };

      const response = await getPendingCurationItems({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      if (response?.status === "success") {
        setData(response?.data?.curations);
        setPagination((p) => ({
          ...p,
          total: response?.data?.pagination?.total_items || 0,
        }));
      }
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
    await fetchPendingSiteCurations(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchPendingSiteCurations(true);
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
    const cleanedSelectedRows = Object.fromEntries(
      Object.entries(newSelectedRows).filter(([_, value]) => value === true)
    );
    console.log("cleanedSelectedRows", cleanedSelectedRows);
    setSelectedRows(cleanedSelectedRows);
  };

  return (
    <div className="flex-1 min-h-0">
      <Table
        id={"site-curation-approval-table"}
        columns={columns}
        data={data}
        loading={loading}
        filters={filters}
        pagination={pagination}
        searchPlaceholder="Search..."
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onRemoveFilter={handleRemoveFilter}
        selectableRows={true}
        selectedRows={selectedRows}
        onRowSelectionChange={handleRowSelectionChange}
        onFilteredDataChange={setFilteredData}
      />
    </div>
  );
}
