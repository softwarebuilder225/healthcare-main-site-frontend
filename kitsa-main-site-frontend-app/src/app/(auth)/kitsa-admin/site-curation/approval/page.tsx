"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { EyeOutlined } from "@ant-design/icons";
import { formatDate } from "date-fns";

import Chip from "@/components/ui/Chip";
import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import ActionCell from "@/components/ui/table/cell/ActionCell";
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
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "site-curation-approval-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "request_type",
      label: "Request Type",
      chipLabel: "Request Type",
      type: "autocomplete" as const,
      value: [],
      options: [
        {
          label: "Delete",
          value: "Delete",
        },
        {
          label: "Rename",
          value: "Rename",
        },
        {
          label: "Location",
          value: "Location",
        },
        {
          label: "Coordinates",
          value: "Coordinates",
        },
        {
          label: "Merge",
          value: "Merge",
        },
      ],
    },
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
  const [totalCount, setTotalCount] = useState<number>(0);

  const columns = [
    {
      label: "Last Updated",
      accessor: "updated_at",
      sortable: true,
      renderCell: (row: any) => (
        <span>{formatDate(row?.updated_at, "dd MMM yyyy hh:mm a")}</span>
      ),
      width: "180px",
    },
    {
      label: "Request Type",
      accessor: "operation_type",
      renderCell: (row: any) => (
        <>
          {/* {row?.operation_type[0].toUpperCase() + row?.operation_type.slice(1)} */}
          <Chip
            label={
              row?.operation_type[0].toUpperCase() +
              row?.operation_type.slice(1)
            }
            status={row?.operation_type}
          />
        </>
      ),
      sortable: true,
    },
    {
      label: "Site ID",
      accessor: "site_id",
      sortable: true,
    },
    {
      label: "Kitsa ID",
      accessor: "kitsa_id",
      renderCell: (row: any) => (
        <Link
          href={`/s/${row?.profile_id}`}
          className="text-primary hover:underline cursor-pointer"
          target="_blank"
        >
          {row?.kitsa_id}
        </Link>
      ),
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
            delete: false,
            rename: false,
            location: false,
            coordinates: false,
            merge: false,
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
            delete: filters
              .filter((f) => f.key === "request_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value)
              .includes("Delete")
              ? true
              : false,
            rename: filters
              .filter((f) => f.key === "request_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value)
              .includes("Rename")
              ? true
              : false,
            location: filters
              .filter((f) => f.key === "request_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value)
              .includes("Location")
              ? true
              : false,
            coordinates: filters
              .filter((f) => f.key === "request_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value)
              .includes("Coordinates")
              ? true
              : false,
            merge: filters
              .filter((f) => f.key === "request_type")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value)
              .includes("Merge")
              ? true
              : false,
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
        setTotalCount(response?.data?.pagination?.total_items || 0);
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

  // Helper function to find the next item in the table
  const findNextItem = (currentItem: any) => {
    if (!currentItem || data.length <= 1) return null;

    const currentIndex = data.findIndex(
      (item) => item.kitsa_id === currentItem.kitsa_id
    );
    if (currentIndex === -1) return null;

    // If current item is the last one, return the first item
    if (currentIndex === data.length - 1) {
      return data[0];
    }

    // Otherwise, return the next item
    return data[currentIndex + 1];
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
            child_kitsa_ids: [kitsa_id],
          });
          break;
        default:
          throw new Error(`Unknown operation type: ${operation_type}`);
      }

      if (response?.status === "success") {
        showSuccessToast(response?.message || "Request approved successfully");

        // Find the next item before removing current item
        const nextItem = findNextItem(selectedSite);

        // Remove current item from data
        setData((prev) => prev.filter((d) => d.kitsa_id !== kitsa_id));
        setPagination((p) => ({
          ...p,
          total: totalCount - 1,
        }));
        setTotalCount(totalCount - 1);

        // If there's a next item, open its modal
        if (nextItem) {
          setSelectedSite(nextItem);
          // Keep modal open for next item
        } else {
          // No more items, close modal
          setShowDetailsModal(false);
          setSelectedSite(null);
        }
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

        // Find the next item before removing current item
        const nextItem = findNextItem(selectedSite);

        // Remove current item from data
        setData((prev) =>
          prev.filter((d) => d.kitsa_id !== selectedSite.kitsa_id)
        );
        setPagination((p) => ({
          ...p,
          total: totalCount - 1,
        }));
        setTotalCount(totalCount - 1);

        // If there's a next item, open its modal
        if (nextItem) {
          setSelectedSite(nextItem);
          // Keep modal open for next item
        } else {
          // No more items, close modal
          setShowDetailsModal(false);
          setSelectedSite(null);
        }
      }
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to reject request");
    } finally {
      setRejectLoading(false);
    }
  };

  const tabs = [
    { name: "Main", href: "/kitsa-admin/site-curation/main" },
    { name: "Approval Requests", href: "/kitsa-admin/site-curation/approval" },
  ];

  return (
    <>
      <PageHeader label="Site Curation Management" title="Site Curation Approval" />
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
        />
      </MainCard>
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
    </>
  );
}
