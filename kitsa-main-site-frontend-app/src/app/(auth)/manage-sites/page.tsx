"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";

import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/table/Table";
import SiteDetailCell from "@/components/ui/table/cell/SiteDetailCell";
import { FilterField } from "@/types";
import { getManagedSites } from "@/app/api/profiles/org/sites";

type DetailFieldProps = {
  label: string;
  value?: React.ReactNode;
  editable?: boolean;
  onEdit?: () => void;
  mono?: boolean;
};

const DetailField = ({
  label,
  value,
  editable,
  onEdit,
  mono,
}: DetailFieldProps) => {
  const hasValue = value !== undefined && value !== null && value !== "";
  return (
    <div className="group flex flex-col gap-1 min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {editable && (
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit"
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {hasValue ? (
        <div
          className={`text-[13px] leading-snug truncate text-foreground font-medium${mono ? " font-mono text-[12px]" : ""}`}
        >
          {value}
        </div>
      ) : (
        <div className="text-[13px] leading-snug truncate text-muted-foreground/60 italic font-normal">
          Not set
        </div>
      )}
    </div>
  );
};

const ExpandedRow = ({ row }: { row: any }) => {
  const isVerified = !!row?.is_verified;
  const isEhrConnected = !!row?.is_ehr_connected;

  return (
    <div className="border-t border-border/70 bg-card px-5 py-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
          Site Detail
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
        <DetailField label="Site ID" value={row?.site_id} />
        <DetailField label="Profile ID" value={row?.profile_id} mono />
        <DetailField
          label="Team Members"
          value={
            row?.team_members && row.team_members.length > 0
              ? row.team_members.length
              : undefined
          }
          editable
        />
        <DetailField
          label="Organization"
          value={row?.organization?.name || row?.organization}
          editable
        />
        <DetailField
          label="Affiliated Groups"
          value={
            row?.affiliated_groups && row.affiliated_groups.length > 0
              ? row.affiliated_groups
                .map((g: any) => (typeof g === "string" ? g : g?.name))
                .filter(Boolean)
                .join(", ")
              : undefined
          }
          editable
        />
        <div className="group flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Verified Status
            </span>
          </div>
          {isVerified ? (
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Verified
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-rose-600">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              Unverified
            </div>
          )}
        </div>
        <div className="group flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              EHR Connected
            </span>
          </div>
          <div className="text-[13px] text-muted-foreground/70 italic font-normal">
            {isEhrConnected ? "Yes" : "No"}
          </div>
        </div>
        <DetailField label="Notes" value={row?.notes} editable />
      </div>
    </div>
  );
};

export default function ManageSitesPage() {
  const router = useRouter();

  const activeOrganization = localStorage.getItem("active-org")
    ? JSON.parse(localStorage.getItem("active-org") || "{}")
    : null;

  const FILTERS_STORAGE_KEY = "manage-sites-table-filters";
  const defaultFilters: FilterField[] = [
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of conditions...",
    },
    {
      key: "sponsors",
      label: "Sponsors",
      chipLabel: "Sponsors",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Please add a list of sponsors...",
    },
    {
      key: "facility_name",
      label: "Facility Name",
      chipLabel: "Facility Name",
      type: "text" as const,
      value: "",
      placeholder: "Filter Facility Name",
    },
    {
      key: "nct_id",
      label: "NCT ID",
      chipLabel: "NCT ID",
      type: "text" as const,
      value: "",
      placeholder: "Filter NCT ID",
    },
    {
      key: "state",
      label: "State",
      chipLabel: "State",
      type: "text" as const,
      value: "",
      placeholder: "Filter State",
    },
    {
      key: "city",
      label: "City",
      chipLabel: "City",
      type: "text" as const,
      value: "",
      placeholder: "Filter City",
    },
    {
      key: "zip",
      label: "Zip",
      chipLabel: "Zip",
      type: "text" as const,
      value: "",
      placeholder: "Filter Zip",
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

  const [data, setData] = useState<any[]>([]);

  const columns = [
    {
      label: "Sites",
      accessor: "name",
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <SiteDetailCell
          title="Edit Profile"
          name={row.name}
          profile_id={row.profile_id}
          city={row.city}
          state={row.state}
          zip={row.zip}
          onViewDetails={() => {
            router.push(`/manage-sites/${row.profile_id}`);
          }}
        />
      ),
      sortable: true,
      width: "50%",
    },
    {
      label: "Total Trials",
      accessor: "total_trials_count",
      renderCell: (row: any) => (
        <div className="text-foreground text-sm font-semibold">
          {row?.total_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
    {
      label: "Active Trials",
      accessor: "recruiting_trials_count",
      renderCell: (row: any) => (
        <div className="text-foreground text-sm font-semibold">
          {row?.recruiting_trials_count || 0}
        </div>
      ),
      sortable: true,
    },
  ];

  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    onPageChange: (page: number) => setPagination((p) => ({ ...p, page })),
    onPageSizeChange: (pageSize: number) =>
      setPagination((p) => ({ ...p, pageSize })),
  });
  const [search, setSearch] = useState("");

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await fetchManagedSites(false);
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
      await fetchManagedSites(false);
      setLoading(false);
    };

    if (loading) return;

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchManagedSites = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {}
        : {
          conditions:
            filters
              .filter((f) => f.key === "conditions")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          sponsors:
            filters
              .filter((f) => f.key === "sponsors")
              .map((f) => f.value)[0]
              ?.map((v: any) => v.value) || undefined,
          facility_name:
            filters
              .filter((f) => f.key === "facility_name")
              .map((f) => f.value)[0] || "",
          nct_id:
            filters
              .filter((f) => f.key === "nct_id")
              .map((f) => f.value)[0] || "",
          state:
            filters.filter((f) => f.key === "state").map((f) => f.value)[0] ||
            "",
          city:
            filters.filter((f) => f.key === "city").map((f) => f.value)[0] ||
            "",
          zip:
            filters.filter((f) => f.key === "zip").map((f) => f.value)[0] ||
            "",
        };

      const responseData = await getManagedSites({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      const { sites, pagination: responsePagination } = responseData?.data;

      setData(sites || []);
      setPagination((p) => ({
        ...p,
        total: responsePagination?.total_items || 0,
      }));
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch manage sites.");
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
    await fetchManagedSites(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchManagedSites(true);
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
                f.type === "autocomplete" ||
                f.type === "creatableautocomplete"
                ? []
                : "",
          }
          : f
      )
    );
  };

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <PageHeader
        label="My Organization"
        title="Manage Sites"
        actions={
          <Button
            title="Manage Organization"
            size="sm"
            onClick={() => router.push(`/manage-org/${activeOrganization?.profile_id}`)}
            className="gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
          />
        }
      />
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Table
          id={"manage-sites-table"}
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
          expandableRows={true}
          renderExpandedRow={(row) => <ExpandedRow row={row} />}
        />
      </MainCard>
    </div>
  );
}
