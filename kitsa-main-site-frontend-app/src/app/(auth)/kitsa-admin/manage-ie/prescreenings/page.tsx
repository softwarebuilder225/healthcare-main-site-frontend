"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

import Table from "@/components/ui/table/Table";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import StatusCell from "@/components/ui/table/cell/StatusCell";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { PreScreening } from "@/types/prescreenings";
import { AdminOrganization } from "@/types/user";
import {
  adminFilterPrescreenings,
  adminUpdatePrescreeningDetails,
  adminDeletePrescreenings,
} from "@/app/api/kitsa-admin/ie/prescreening";
import { convertSingleOptions, convertStatusFilterOptions } from "@/utils";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Spin from "@/components/ui/Spin";

export default function PreScreeningPage() {
  const router = useRouter();
  const pathname = usePathname();
  const FILTERS_STORAGE_KEY = "manage-screening-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "org_id",
      label: "Organization",
      chipLabel: "Organization",
      type: "select" as const,
      value: "",
      options: [],
    },
    {
      key: "trial_name",
      label: "Trial",
      chipLabel: "Trial",
      type: "text" as const,
      value: "",
    },
    {
      key: "status",
      label: "Status",
      chipLabel: "Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
  ];

  const [availableTags, setAvailableTags] = useState<any[]>([]);
  const [statusOptions, setStatusOptions] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<AdminOrganization[]>([]);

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

  const [data, setData] = useState<PreScreening[]>([]);
  const [selectedItem, setSelectedItem] = useState<PreScreening | null>(null);
  const [deletingRows, setDeletingRows] = useState<Set<string>>(new Set());
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);

  const handleConfirmDelete = async () => {
    if (!selectedItem) return;

    setDeletingRows((prev) => {
      const newSet = new Set(prev);
      newSet.add(selectedItem.pre_screening_uq_id);
      return newSet;
    });
    try {
      await adminDeletePrescreenings({
        prescreening_id_list: [selectedItem.id],
        permanently_delete: true,
      });
      // Refresh data
      setData((prev) =>
        prev.filter(
          (item) =>
            item.pre_screening_uq_id !== selectedItem.pre_screening_uq_id
        )
      );
    } catch (error) {
      console.error("Error deleting pre-screening: " + (error as any)?.message);
    } finally {
      setDeletingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(selectedItem.pre_screening_uq_id);
        return newSet;
      });
      setShowDeleteConfirmModal(false);
      setSelectedItem(null);
    }
  };

  const columns = [
    {
      label: "Organization",
      accessor: "org_id",
      sortable: true,
      renderCell: (row: any) => {
        const org = organizations.find((item) => item.org_id === row.org_id);
        return !!org ? org.name : row.org_id;
      },
    },
    {
      label: "Trial",
      accessor: "trial_identifier",
      // renderCell: (row: PreScreening) => (
      //   <Link
      //     href={`/prescreening/${row.id}`}
      //     className="text-primary hover:underline cursor-pointer font-normal"
      //   >
      //     {row.trial_identifier}
      //   </Link>
      // ),
      sortable: true,
      width: "150px",
    },
    {
      label: "Trial Title",
      accessor: "trial_info",
      sortable: true,
      renderCell: (row: PreScreening) => row?.trial_title || "N/A",
    },
    {
      label: "Sponsor",
      accessor: "sponsor",
      sortable: true,
      renderCell: (row: PreScreening) => {
        const sponsors = row?.sponsors || [];
        if (sponsors.length === 0) return "N/A";
        if (sponsors.length === 1) return sponsors[0];
        return (
          <div className="group relative">
            <span>{sponsors[0]}</span>
            {sponsors.length > 1 && (
              <>
                <span className="text-muted-foreground ml-1">
                  +{sponsors.length - 1} more
                </span>
                <div className="absolute bottom-full left-0 mb-2 px-3 py-2 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 max-w-xs">
                  {sponsors.join(", ")}
                </div>
              </>
            )}
          </div>
        );
      },
    },
    {
      label: "Status",
      accessor: "status",
      renderCell: (row: PreScreening) => (
        <StatusCell
          row={row}
          api={adminUpdatePrescreeningDetails}
          buildPayload={(row: PreScreening, status) => ({
            prescreening_id: row.id,
            status,
          })}
          availableStatus={statusOptions}
        />
      ),
      sortable: true,
    },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: PreScreening, value: any) => (
        <NoteCell
          row={row}
          value={value}
          api={adminUpdatePrescreeningDetails}
          buildPayload={(row: PreScreening, notes) => ({
            prescreening_id: row.id,
            notes,
          })}
        />
      ),
      sortable: true,
      width: "300px",
    },
    {
      label: "Tags",
      accessor: "tags",
      sortable: true,
      renderCell: (
        row: PreScreening,
        value: any,
        onEdit: (val: any) => void
      ) => (
        <TagCell
          row={row}
          api={adminUpdatePrescreeningDetails}
          buildPayload={(row: PreScreening, tags) => ({
            prescreening_id: row.id,
            tags: tags,
          })}
          onSave={onEdit}
          value={row.tags || []}
        />
      ),
    },
    {
      label: "Action",
      accessor: "action",
      renderCell: (row: PreScreening) => {
        const isDeleting = deletingRows.has(row.pre_screening_uq_id);
        return (
          <ActionCell
            buttons={[
              // {
              //   icon: (
              //     <div className="group relative">
              //       <EditOutlined className="text-[#1890ff]" />
              //       <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-background bg-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
              //         Edit Pre-Screening
              //       </div>
              //     </div>
              //   ),
              //   onClick: () => router.push(`/prescreening/${row.id}`),
              //   ariaLabel: "edit-prescreening",
              //   disabled: isDeleting,
              // },
              {
                icon: isDeleting ? (
                  <Spin size="small" />
                ) : (
                  <DeleteOutlined className="text-[#EF4444]" />
                ),
                ariaLabel: "delete-prescreening",
                disabled: isDeleting,
                onClick: () => {
                  setSelectedItem(row);
                  setShowDeleteConfirmModal(true);
                },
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
  const [search, setSearch] = useState("");

  useEffect(() => {
    setFilters((prev) =>
      prev.map((f) => {
        switch (f.key) {
          case "org_id":
            return {
              ...f,
              options: organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              })),
            };
          default:
            return f;
        }
      })
    );
  }, [organizations]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchPreScreeningDashboard(false),
          fetchAllOrganizations(),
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

  // Handle pagination changes
  useEffect(() => {
    if (isInitialLoad) return;

    const fetchData = async () => {
      setLoading(true);
      await fetchPreScreeningDashboard(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "my_prescreenings_dashboard",
        kitsa_admin: true,
      });

      const statusOpts = convertStatusFilterOptions(responseData?.status || []);
      const tagOpts = convertSingleOptions(responseData?.tags || []);

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "status":
              return {
                ...f,
                options: statusOpts,
              };
            case "tags":
              return {
                ...f,
                options: tagOpts,
              };
            default:
              return f;
          }
        })
      );
      setAvailableTags(tagOpts);
      setStatusOptions(statusOpts);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchAllOrganizations = async () => {
    try {
      const { organizations } = await websiteGeneralFilterValues({
        module: "all_org_list",
      });
      setOrganizations(organizations);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch organizations");
    }
  };

  const fetchPreScreeningDashboard = async (isReset: boolean) => {
    try {
      const org_id = filters.find((f) => f.key === "org_id")?.value || "";

      const payload = isReset
        ? {
            org_id: "",
            trial_name: "",
            status: [],
            tags: [],
          }
        : {
            trial_name:
              filters
                .filter((f) => f.key === "trial_name")
                .map((f) => f.value)[0] || "",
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
            org_id: org_id || undefined,
          };

      const {
        prescreenings = [],
        pagination: { total_items },
      } = await adminFilterPrescreenings({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(prescreenings);
      setPagination((p) => ({
        ...p,
        total: total_items || 0,
      }));
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch pre-screening data");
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
    await fetchPreScreeningDashboard(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) => ({
        ...f,
        value: f.type === "text" ? "" : [],
        options:
          f.key === "status"
            ? statusOptions
            : f.key === "tags"
            ? availableTags
            : f.key === "org_id"
            ? organizations.map((org) => ({
                label: org.name,
                value: org.org_id,
              }))
            : [],
      }))
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchPreScreeningDashboard(true);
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

  const tabs = [
    { name: "IE Source Management", href: "/kitsa-admin/manage-ie/source" },
    { name: "PreScreening Management", href: "/kitsa-admin/manage-ie/prescreenings" },
  ];

  return (
    <>
      <PageHeader label="Inclusion & Exclusion" title="Pre-Screening Management" />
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
          id={"pre-screening-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
        />
      </MainCard>
      {selectedItem && (
        <ConfirmModal
          isOpen={showDeleteConfirmModal}
          loading={deletingRows.has(selectedItem.pre_screening_uq_id)}
          onClose={() => setShowDeleteConfirmModal(false)}
          description={`Are you sure you want to permanently delete the Pre-Screening for ${selectedItem.trial_identifier}? This action cannot be undone.`}
          onConfirm={handleConfirmDelete}
          confirmText="Delete"
          title="Delete Pre-Screening"
        />
      )}
    </>
  );
}
