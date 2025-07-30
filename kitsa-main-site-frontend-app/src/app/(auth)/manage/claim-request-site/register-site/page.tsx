"use client";
import React, { useCallback, useEffect, useState } from "react";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import Chip from "@/components/ui/Chip";
import { FilterField } from "@/types";
import { filterSiteRegisterRequests } from "@/app/api/kitsa-admin/claim-request-site/register-site";
import { access } from "fs";

export default function KitsaAdminRegisterSitePage() {
  const FILTERS_STORAGE_KEY = "register-site-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "select" as const,
      value: [],
      options: [
        { label: "New Request", value: "new_request" },
        { label: "In Review", value: "in_review" },
        { label: "Approved", value: "approved" },
        { label: "Rejected", value: "rejected" },
      ],
    },
    {
      key: "search_query",
      label: "Keyword",
      chipLabel: "keyword",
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
        } catch {
          console.error(
            "Failed to parse stored filters, using default filters"
          );
          return defaultFilters;
        }
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "Name",
      accessor: "site_name",
      sortable: true,
    },
    {
      label: "Contact Name",
      accessor: "contact_name",
      sortable: true,
    },
    {
      label: "Contact Email",
      accessor: "contact_email",
      sortable: true,
    },
    {
      label: "Contact Phone",
      accessor: "contact_phone",
      sortable: true,
    },
    {
      label: "Role",
      accessor: "role",
      sortable: true,
    },
    {
      label: "Address",
      accessor: "site_address",
      sortable: true,
      hidden: true,
    },
    {
      label: "City",
      accessor: "site_city",
      sortable: true,
      hidden: true,
    },
    {
      label: "State",
      accessor: "site_state",
      sortable: true,
      hidden: true,
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <Chip
          label={row.status}
          color={
            row.status === "new_request"
              ? "blue"
              : row.status === "in_review"
              ? "yellow"
              : row.status === "approved"
              ? "green"
              : "red"
          }
          className="capitalize"
          status={row.status}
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
          api={() => {}}
          buildPayload={(row: any, tags: any) => ({
            claim_site_id: row.id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          volunteerListNames={row.tags}
        />
      ),
      width: "300px",
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={() => {}}
          buildPayload={(row, notes) => ({
            claim_site_id: row.id,
            notes: notes,
          })}
        />
      ),
      sortable: true,
      width: "300px",
    },
  ];
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 25,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });

  // Handle pagination changes
  useEffect(() => {
    fetchSiteRegisterRequests(false);
  }, [pagination.page, pagination.pageSize]);

  const fetchSiteRegisterRequests = useCallback(
    async (isReset: boolean) => {
      setLoading(true);
      try {
        const payload = isReset
          ? {
              status: [],
              search_query: [],
            }
          : {
              status:
                filters
                  .filter((f) => f.key === "status")
                  .map(({ value }) => value)[0] || [],
              search_query:
                filters
                  .filter((f) => f.key === "search_query")
                  .map((f) => f.value)[0] || "",
            };

        const responseData = await filterSiteRegisterRequests({
          page: pagination.page - 1,
          limit: pagination.pageSize,
          ...payload,
        });

        setData(responseData?.requests || []);
        setPagination((p) => ({
          ...p,
          total: responseData?.pagination?.total_count || 0,
        }));
      } catch (err: any) {
        console.log(err?.message || "Failed to fetch claim sites");
      } finally {
        setLoading(false);
      }
    },
    [filters, pagination.page, pagination.pageSize]
  );

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    await fetchSiteRegisterRequests(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSiteRegisterRequests(true);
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

  return (
    <div className="flex-1 min-h-0">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="flex-1 min-h-0">
          <Table
            id={"register-site-table"}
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
          />
        </div>
      </MainCard>
    </div>
  );
}
