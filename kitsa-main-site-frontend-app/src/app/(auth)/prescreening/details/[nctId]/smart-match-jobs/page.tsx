"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import { showErrorToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { smartmatchJobsDashboard } from "@/app/api/smartmatch";

export default function SmartMatchJobsPage() {
  const params = useParams();
  const nctId = params.nctId as string;

  const FILTERS_STORAGE_KEY = "smart-match-jobs-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "org_name",
      label: "Org Name",
      chipLabel: "Org Name",
      type: "text" as const,
      value: "",
      placeholder: "Enter organization name",
    },
    {
      key: "status",
      label: "Job Status",
      chipLabel: "Job Status",
      type: "text" as const,
      value: "",
      placeholder: "Enter job status",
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

  const columns = [
    {
      label: "Org Name",
      accessor: "org_name",
      sortable: true,
    },
    {
      label: "Job ID",
      accessor: "job_id",
      renderCell: (row: any) => (
        <Link
          href={`/prescreening/details/${nctId}/smart-match-jobs/${row.job_id}/${row.org_id}`}
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
        >
          {row.job_id}
        </Link>
      ),
      sortable: true,
    },
    {
      label: "Job Status",
      accessor: "status",
      sortable: true,
    },
    {
      label: "Job Submitted Date",
      accessor: "created_display_date",
      sortable: true,
    },
    {
      label: "Job Completion Date",
      accessor: "last_updated_display_date",
      sortable: true,
    },
    {
      label: "Job Submitted By",
      accessor: "created_user_name",
      sortable: true,
    },
    {
      label: "Total Patients",
      accessor: "total_patients",
      sortable: true,
    },
    {
      label: "Patients Eligible",
      accessor: "patients_identified",
      sortable: true,
    },
    {
      label: "Patient List Name",
      accessor: "volunteer_list_names",
      sortable: true,
    },
  ];

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchSmartMatchJobsData(false)]);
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
      await fetchSmartMatchJobsData(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchSmartMatchJobsData = async (isReset: boolean) => {
    try {
      const payload = isReset
        ? {
            org_name: "",
            status: "",
          }
        : {
            org_name: filters.find((f) => f.key === "org_name")?.value || "",
            status: filters.find((f) => f.key === "status")?.value || "",
          };

      const responseData = await smartmatchJobsDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        nct_id: nctId,
        ...payload,
      });

      setData(responseData.data);
      setPagination((p) => ({ ...p, total: responseData.total }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch smart match jobs data");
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
    await fetchSmartMatchJobsData(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchSmartMatchJobsData(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value: "",
            }
          : f
      )
    );
  };

  const breadcrumbLinks = [
    { title: "Prescreening", to: "/prescreening" },
    { title: nctId, to: `/prescreening/details/${nctId}` },
    { title: "SmartMatch Jobs" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          heading={`Smart Match Jobs (${nctId})`}
          links={breadcrumbLinks}
        />

        <Table
          id={"smart-match-jobs-table"}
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
    </div>
  );
}
