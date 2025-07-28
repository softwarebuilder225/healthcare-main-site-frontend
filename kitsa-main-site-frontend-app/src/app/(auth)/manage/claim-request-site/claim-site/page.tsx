"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Table from "@/components/ui/table/Table";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { portalGeneralFilterValues } from "@/app/api/common";
import {
  claimSitesDashboard,
  claimSitesDelete,
  claimSitesUpdate,
} from "@/app/api/kitsa-admin/claim-request-site/claim-site";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";

export default function KitsaAdminClaimSitePage() {
  const router = useRouter();
  const FILTERS_STORAGE_KEY = "claim-site-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "name",
      label: "Name",
      chipLabel: "Name",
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

  const [availableStatus, setAvailableStatus] = useState<any[]>([
    {
      label: "New Request",
      value: "new_request",
    },
    {
      label: "In Review",
      value: "in_review",
    },
    {
      label: "Approved",
      value: "approved",
    },
    {
      label: "Rejected",
      value: "rejected",
    },
  ]);
  const [data, setData] = useState<any[]>([]);
  const columns = [
    {
      label: "Name",
      accessor: "name",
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
      label: "Status",
      accessor: "status",
      renderCell: (row: any) => (
        <StatusCell
          row={row}
          api={claimSitesUpdate}
          buildPayload={(row, status) => ({
            claim_site_id: row.claim_site_id,
            status,
          })}
          availableStatus={availableStatus}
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
            org_id: row.org_id,
            claim_site_id: row.claim_site_id,
            tags: tags,
          })}
          tagOptions={[]}
          onSave={onEdit}
          volunteerListNames={row.tags}
        />
      ),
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
            claim_site_id: row.claim_site_id,
            notes,
            ...(row.org_id ? { org_id: row.org_id } : {}),
          })}
        />
      ),
      sortable: true,
      width: "500px",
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
        // await Promise.all([fetchFilterValues(), fetchClaimSites(false)]);
        await Promise.all([fetchClaimSites(false)]);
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
      await fetchClaimSites(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  // const fetchFilterValues = async () => {
  //   try {
  //     const responseData = await portalGeneralFilterValues({
  //       module: "claim_site_dashboard",
  //     });

  //     setFilters((prev) =>
  //       prev.map((f) => {
  //         switch (f.key) {
  //           case "status":
  //             return {
  //               ...f,
  //               options: convertStatusFilterOptions(responseData?.status || []),
  //             };
  //           case "tags":
  //             return {
  //               ...f,
  //               options: convertSingleOptions(responseData?.tags || []),
  //             };
  //           default:
  //             return f;
  //         }
  //       })
  //     );
  //   } catch (err: any) {
  //     showErrorToast(err?.message || "Failed to fetch filter values");
  //   }
  // };

  const fetchClaimSites = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            status: [],
            tags: [],
          }
        : {
            status:
              filters
                .filter((f) => f.key === "status")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            tags:
              filters
                .filter((f) => f.key === "tags")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
          };

      const responseData = await claimSitesDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.items || []);
      setPagination((p) => ({
        ...p,
        total: responseData?.pagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch claim sites");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    console.log("newFilters", newFilters);
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchClaimSites(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchClaimSites(true);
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

  const breadcrumbLinks = [
    { title: "My Protocols", to: "/my-protocols" },
    { title: "Dashboard" },
  ];

  return (
    <div className="flex-1 min-h-0">
      <MainCard
        className="relative w-full h-full flex flex-col p-4 sm:p-6 lg:p-[20px]"
        border={true}
      >
        <div className="flex-1 min-h-0">
          <Table
            id={"claim-site-table"}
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
