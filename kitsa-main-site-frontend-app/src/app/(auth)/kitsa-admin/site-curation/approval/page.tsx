"use client";
import React, { useEffect, useState } from "react";

import { EyeOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Chip from "@/components/ui/Chip";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { ViewRequestModal } from "./ViewRequestModal";

import {
  getPendingCurationItems,
  rejectPendingRequests,
  approveSiteDeletions,
  approveSiteRenames,
  approveSiteLocationUpdates,
  approveSiteCoordinatesUpdates,
  approveSiteMerges,
} from "@/app/api/kitsa-admin/site-curation/index";
import { FilterField } from "@/types";

export default function SiteCurationApprovalPage() {
  const FILTERS_STORAGE_KEY = "site-curation-approval-table-filters";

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
      label: "Actions",
      accessor: "action",
      renderCell: (row: any) => (
        <ActionCell
          buttons={[
            {
              icon: (
                <EyeOutlined style={{ fontSize: "16px", color: "#1890ff" }} />
              ),
              onClick: () => {
                setSelectedSite(row);
                setShowDetailsModal(true);
              },
              ariaLabel: "request-details",
              title: "View the request",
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

  const [selectedSite, setSelectedSite] = useState<any | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [approveLoading, setApproveLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState(false);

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

  const handleApproveRequest = async () => {
    if (!selectedSite) return;

    setApproveLoading(true);
    try {
      let response;
      const { operation_type, kitsa_id } = selectedSite;

      switch (operation_type) {
        case "delete":
          response = await approveSiteDeletions({
            kitsa_ids: [kitsa_id],
          });
          break;
        case "rename":
          response = await approveSiteRenames({
            kitsa_ids: [kitsa_id],
          });
          break;
        case "location":
          response = await approveSiteLocationUpdates({
            kitsa_ids: [kitsa_id],
          });
          break;
        case "coordinates":
          response = await approveSiteCoordinatesUpdates({
            kitsa_ids: [kitsa_id],
          });
          break;
        case "merge":
          response = await approveSiteMerges({
            kitsa_ids: [kitsa_id],
          });
          break;
        default:
          throw new Error(`Unknown operation type: ${operation_type}`);
      }

      if (response?.status === "success") {
        showSuccessToast(response?.message || "Request approved successfully");
        setShowDetailsModal(false);
        setSelectedSite(null);
        // Refresh the data
        // await fetchPendingSiteCurations(false);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to approve request");
    } finally {
      setApproveLoading(false);
    }
  };

  const handleRejectRequest = async (reason: string) => {
    if (!selectedSite) return;

    setRejectLoading(true);
    try {
      const response = await rejectPendingRequests({
        rejections: [
          {
            kitsa_id: selectedSite.kitsa_id,
            operation_type: selectedSite.operation_type,
          },
        ],
        rejection_reason: reason,
      });

      if (response?.status === "success") {
        showSuccessToast(response?.message || "Request rejected successfully");
        setShowDetailsModal(false);
        setSelectedSite(null);
        // Refresh the data
        // await fetchPendingSiteCurations(false);
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to reject request");
    } finally {
      setRejectLoading(false);
    }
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
      <ViewRequestModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedSite(null);
        }}
        onApprove={handleApproveRequest}
        onReject={handleRejectRequest}
        site={selectedSite}
        approveLoading={approveLoading}
        rejectLoading={rejectLoading}
      />
    </div>
  );
}
