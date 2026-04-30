"use client";
import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

import MainCard from "@/components/ui/MainCard";
import Chip from "@/components/ui/Chip";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import { showErrorToast } from "@/components/ui/Toast";
import Button from "../Button";
import ChipItems from "@/components/ui/ChipItems";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { trialFinderSmartSearch } from "@/app/api/my-trials";
import { convertSingleOptions } from "@/utils";

// Dynamically import ApexCharts to avoid SSR issues
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

function ExpandedRow({ row }: { row: any }) {
  return (
    <div className="p-6 bg-background">
      {/* Header Row */}
      <div className="grid grid-cols-12 gap-4 mb-4">
        <div className="col-span-3">
          <h6 className="text-sm font-medium text-[#222222]">Trial Title</h6>
        </div>
        <div className="col-span-2">
          <h6 className="text-sm font-medium text-[#222222]">Type</h6>
        </div>
        <div className="col-span-2">
          <h6 className="text-sm font-medium text-[#222222]">Status</h6>
        </div>
        <div className="col-span-2">
          <h6 className="text-sm font-medium text-[#222222]">
            Study Started From
          </h6>
        </div>
        <div className="col-span-2">
          <h6 className="text-sm font-medium text-[#222222]">Age Range</h6>
        </div>
        <div className="col-span-1">
          <h6 className="text-sm font-medium text-[#222222]">Gender</h6>
        </div>
      </div>

      {/* Data Row */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-3">
          <p className="text-sm text-[#222222]">{row.brief_title || "N/A"}</p>
        </div>
        <div className="col-span-2">
          <p className="text-sm text-[#222222]">{row.study_type || "N/A"}</p>
        </div>
        <div className="col-span-2">
          <Chip label={row.overall_status || "N/A"} status={"in_process"} />
        </div>
        <div className="col-span-2">
          <p className="text-sm text-[#222222]">{row.start_date || "N/A"}</p>
        </div>
        <div className="col-span-2">
          <p className="text-sm text-[#222222]">
            {(() => {
              if (!row.age_range) return "N/A";
              const ageList = [
                row.age_range.adult === true ? "Adult" : null,
                row.age_range.child === true ? "Child" : null,
                row.age_range.older_adult === true ? "Old Adult" : null,
              ].filter((element) => element !== null) as string[];
              return ageList.length > 0 ? ageList.join(", ") : "N/A";
            })()}
          </p>
        </div>
        <div className="col-span-1">
          <p className="text-sm text-[#222222]">{row.gender || "N/A"}</p>
        </div>
      </div>
    </div>
  );
}

type ButtonProps = {
  type?: "Button" | "ActionButton" | string;
  icon?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
  variant?: "primary" | "secondary" | "tertiary" | "quaternary";
  disabled?: boolean;
  menuItems?: Array<{
    id: string;
    label: string;
    buttonType?: "primary" | "secondary" | "tertiary" | "quaternary";
    onClick: (...args: any[]) => void;
    disabled?: boolean;
    customIcon?: React.ReactNode;
  }>;
  defaultSelected?: string;
  isLoading?: boolean;
  loadingButtonId?: string | null;
  minWidth?: string;
};

export interface TrialFinderCommonProps {
  filtersStorageKey: string;
  defaultFilters: FilterField[];
  module?: string;
  showBreadcrumbs?: boolean;
  breadcrumbLinks?: Array<{ title: string; to?: string }>;
  showCharts?: boolean;
  showSelectableRows?: boolean;
  containerClassName?: string;
  buttons?: (
    selectedRows: Record<number, boolean>,
    data: any[]
  ) => ButtonProps[];
  buildPayload: (
    filters: FilterField[],
    isReset: boolean,
    withQuery: boolean,
    ageParam: any
  ) => any;
  onResetFilters?: (
    filters: FilterField[],
    setFilters: (filters: FilterField[]) => void
  ) => FilterField[];
}

export default function TrialFinderCommon({
  filtersStorageKey,
  defaultFilters,
  module = "trial_finder_dashboard",
  showBreadcrumbs = false,
  breadcrumbLinks = [],
  showCharts = true,
  showSelectableRows = false,
  containerClassName = "px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto",
  buttons,
  buildPayload,
  onResetFilters,
}: TrialFinderCommonProps) {
  // Removed country & query filters from initialization
  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(filtersStorageKey);
      if (stored) {
        try {
          const parsed: FilterField[] = JSON.parse(stored);
          return parsed.filter((f) => f.key !== "country" && f.key !== "query");
        } catch { }
      }
    }
    return defaultFilters.filter(
      (f) => f.key !== "country" && f.key !== "query"
    );
  });

  // Keep a ref with the latest filters to avoid stale state during Apply
  const filtersRef = useRef<FilterField[]>(filters);

  // Helper to update filters state + ref + storage in one place
  const updateFilters = (newFilters: FilterField[]) => {
    filtersRef.current = newFilters;
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(filtersStorageKey, JSON.stringify(newFilters));
    }
  };

  // Removed allCountries (country filter no longer used)
  const [data, setData] = useState<any[]>([]);
  const [allStudyPhases, setAllStudyPhases] = useState<any[]>([]);
  const [allStudyTypes, setAllStudyTypes] = useState<any[]>([]);
  const [allTrialStatuses, setAllTrialStatuses] = useState<any[]>([]);
  const [minDateRange, setMinDateRange] = useState<string>("");
  const [maxDateRange, setMaxDateRange] = useState<string>("");
  const [dashboardData, setDashboardData] = useState<any>({
    totalSponsors: 0,
    sponsorData: [],
    phaseData: [],
    studyTypeData: [],
  });
  const [selectedRows, setSelectedRows] = useState<Record<number, boolean>>({});

  const columns = [
    {
      label: "Trial ID",
      accessor: "nct_id",
      searchable_columns: [
        "nct_id",
        "trial_identifier",
        "brief_title",
        "conditions",
        "lead_sponsor",
        "phase",
        "study_type",
        "overall_status",
        "start_date",
        "gender",
        "age_range.adult",
        "age_range.child",
        "age_range.older_adult",
      ],
      renderCell: (row: any) => (
        <Link
          href={`https://clinicaltrials.gov/study/${row.nct_id}`}
          target="_blank"
          className="text-sm font-bold tabular-nums text-primary hover:underline cursor-pointer"
        >
          {row.nct_id}
        </Link>
      ),
      sortable: true,
    },
    {
      label: "Trial Identifier",
      accessor: "trial_identifier",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          <ChipItems
            size="small"
            items={row.trial_identifier || []}
            chipColor="tag"
            maxVisible={3}
          />
        </div>
      ),
      sortable: true,
      width: "500px",
    },
    {
      label: "Phase", accessor: "phase", sortable: true,
      renderCell: (row: any) => {
        return (
          <span className="text-sm text-foreground font-semibold">{row.phase || ""}</span>
        );
      },
    },
    {
      label: "Lead Sponsor",
      accessor: "lead_sponsor",
      sortable: true,
      width: "300px",
      renderCell: (row: any) => {
        return (
          <span className="text-sm text-foreground font-semibold">{row.lead_sponsor || ""}</span>
        );
      },
    },
    {
      label: "Conditions",
      accessor: "conditions",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          <ChipItems
            size="small"
            items={row.conditions || []}
            chipColor="condition"
            maxVisible={3}
          />
        </div>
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
  const [search, setSearch] = useState("");

  const sponsorOptions = {
    chart: {
      type: "donut" as const,
    },
    labels: dashboardData.sponsorData.map(
      (item: any) => `${item.name}: ${parseInt(item.value)}`
    ),
    colors: ["#FFCFC0", "#FE8E6B", "#FF5722", "#BA2D00"],
    legend: {
      position: "right" as const,
      offsetY: 0,
      horizontalAlign: "left" as const,
      verticalAlign: "middle" as const,
      height: 150,
      width: 250,
    },
    dataLabels: {
      enabled: false,
    },
    tooltip: {
      enabled: true,
      custom: function ({ seriesIndex }: { seriesIndex?: number }) {
        if (seriesIndex !== undefined) {
          const sponsor = dashboardData.sponsorData[seriesIndex];
          return `<div style="
            background: #fff;
            padding: 8px 12px;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border: 1px solid #e0e0e0;
            font-family: Arial, sans-serif;
            font-size: 14px;
            color: #333;
          ">
            <span>${sponsor?.name}: ${parseInt(
            sponsor.value
          ).toLocaleString()}</span>
          </div>`;
        }
        return "";
      },
    },
    plotOptions: {
      pie: {
        offsetY: 0,
      },
    },
  };

  const sponsorSeries = dashboardData.sponsorData.map((item: any) =>
    parseInt(item.value)
  );

  const studyPhaseOptions = {
    chart: {
      type: "bar" as const,
      stacked: true,
      toolbar: {
        show: false,
      },
    },
    tooltip: {
      enabled: false,
    },
    plotOptions: {
      bar: {
        horizontal: true,
        distributed: true,
        borderRadius: 0,
        strokeWidth: 0,
        barHeight: "80%",
      },
    },
    colors: ["#FFCFC0", "#FE8E6B", "#FF5722", "#BA2D00"],
    dataLabels: {
      enabled: true,
      formatter: function (val: any) {
        return val;
      },
      style: {
        colors: ["#rgb(55, 61, 63)"],
        fontSize: "12px",
        fontWeight: "400",
      },
      align: "center" as const,
      verticalAlign: "middle" as const,
      position: "center" as const,
      offsetX: 0,
      offsetY: 0,
      textAnchor: "middle" as const,
      distributed: true,
    },
    xaxis: {
      categories: dashboardData.phaseData.map((item: any) => item.name),
      labels: {
        show: false,
      },
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      lines: {
        show: false,
      },
    },
    grid: {
      show: false,
      padding: {
        left: 0,
        right: 50,
      },
    },
    legend: {
      show: false,
    },
  };

  const studyPhaseSeries = [
    {
      data: dashboardData.phaseData.map((item: any) => parseInt(item.value)),
    },
  ];

  const studyTypeOptions = {
    chart: {
      type: "donut" as const,
    },
    tooltip: {
      enabled: true,
      custom: function ({ seriesIndex }: { seriesIndex?: number }) {
        if (seriesIndex !== undefined) {
          const studyType = dashboardData.studyTypeData[seriesIndex];
          return `<div style="
            background: #fff;
            padding: 8px 12px;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            border: 1px solid #e0e0e0;
            font-family: Arial, sans-serif;
            font-size: 14px;
            color: #333;
          ">
            <span>${studyType.name}: ${parseInt(
            studyType.value
          ).toLocaleString()}</span>
          </div>`;
        }
        return "";
      },
    },
    labels: dashboardData.studyTypeData.map((item: any) => {
      const value = parseInt(item.value);
      return `${item.name} (${isNaN(value) ? 0 : value.toLocaleString()})`;
    }),
    colors: ["#FFCFC0", "#FE8E6B", "#FF5722", "#BA2D00"],
    legend: {
      position: "right" as const,
      offsetY: 0,
      horizontalAlign: "left" as const,
      verticalAlign: "middle" as const,
      height: 150,
      width: 250,
    },
    dataLabels: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        offsetY: 0,
      },
    },
  };

  const studyTypeSeries = dashboardData.studyTypeData.map((item: any) => {
    const value = parseInt(item.value);
    return isNaN(value) ? 0 : value;
  });

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchFilterValues(),
          fetchTrialFinderData(false, true),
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
      await fetchTrialFinderData(false, false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module,
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "study_phase":
              return {
                ...f,
                options: convertSingleOptions(responseData?.study_phases || []),
              };
            case "study_type":
              return {
                ...f,
                options: convertSingleOptions(responseData?.study_types || []),
              };
            case "trial_status":
              return {
                ...f,
                options: convertSingleOptions(
                  responseData?.trial_statuses || []
                ),
              };
            case "study_start_date":
              return {
                ...f,
                min_date: responseData?.date_range?.min || "",
                max_date: responseData?.date_range?.max || "",
              };
            default:
              return f;
          }
        })
      );
      setAllStudyPhases(convertSingleOptions(responseData?.study_phases || []));
      setAllStudyTypes(convertSingleOptions(responseData?.study_types || []));
      setAllTrialStatuses(
        convertSingleOptions(responseData?.trial_statuses || [])
      );
      setMinDateRange(responseData?.date_range?.min || "");
      setMaxDateRange(responseData?.date_range?.max || "");
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchTrialFinderData = async (
    isReset: boolean,
    withQuery: boolean,
    filtersOverride?: FilterField[]
  ) => {
    try {
      const currentFilters = filtersOverride ?? filtersRef.current;

      const ageFilter = currentFilters.find((f) => f.key === "age_range");
      const ageParam = {
        adult: Array.isArray(ageFilter?.value) ? ageFilter!.value.includes("adult") : false,
        child: Array.isArray(ageFilter?.value) ? ageFilter!.value.includes("child") : false,
        older_adult: Array.isArray(ageFilter?.value) ? ageFilter!.value.includes("old") : false,
      };

      const payload = buildPayload(
        currentFilters,
        isReset,
        withQuery,
        ageParam
      );

      // Only include query if non-empty
      const queryValue = withQuery
        ? (typeof search === "string" ? search.trim() : "")
        : (typeof payload?.query === "string" ? String(payload.query).trim() : "");

      const requestPayload: any = {
        page: pagination.page - 1,
        limit: pagination.pageSize,
      };

      if (queryValue) {
        requestPayload.query = queryValue;
      }

      // Arrays (only include when present)
      if (Array.isArray(payload?.conditions) && payload.conditions.length)
        requestPayload.conditions = payload.conditions;
      if (Array.isArray(payload?.interventions) && payload.interventions.length)
        requestPayload.interventions = payload.interventions;
      if (Array.isArray(payload?.sponsors) && payload.sponsors.length)
        requestPayload.sponsors = payload.sponsors;
      if (Array.isArray(payload?.all_keywords) && payload.all_keywords.length)
        requestPayload.all_keywords = payload.all_keywords;
      if (Array.isArray(payload?.gender) && payload.gender.length)
        requestPayload.gender = payload.gender;
      if (Array.isArray(payload?.study_phases) && payload.study_phases.length)
        requestPayload.study_phases = payload.study_phases;
      if (Array.isArray(payload?.study_types) && payload.study_types.length)
        requestPayload.study_types = payload.study_types;
      if (Array.isArray(payload?.trial_statuses) && payload.trial_statuses.length)
        requestPayload.trial_statuses = payload.trial_statuses;

      // Scalars (only include when non-empty)
      if (typeof payload?.study_start_date === "string" && payload.study_start_date)
        requestPayload.study_start_date = payload.study_start_date;
      if (typeof payload?.country === "string" && payload.country)
        requestPayload.country = payload.country;

      // Age range: include only if user selected any age
      const selectedAnyAge =
        Array.isArray(ageFilter?.value) && ageFilter!.value.length > 0;
      const anyAgeTrue =
        (payload?.age_range?.adult || payload?.age_range?.child || payload?.age_range?.older_adult) ||
        (ageParam.adult || ageParam.child || ageParam.older_adult);

      if (selectedAnyAge && anyAgeTrue) {
        requestPayload.age_range = payload?.age_range ?? ageParam;
      }

      const responseData = await trialFinderSmartSearch(requestPayload);

      // Handle both raw and wrapped StandardResponse formats
      const trials =
        Array.isArray(responseData?.trials)
          ? responseData.trials
          : Array.isArray(responseData?.data?.trials)
            ? responseData.data.trials
            : [];

      const total =
        typeof responseData?.total === "number"
          ? responseData.total
          : typeof responseData?.data?.total === "number"
            ? responseData.data.total
            : 0;

      const extracted =
        responseData?.extracted_entities ??
        responseData?.data?.extracted_entities;

      const stats =
        responseData?.statistics ?? responseData?.data?.statistics;

      setData(trials);
      setPagination((p) => ({ ...p, total }));

      fillPreciseFilters(extracted);
      fillGraph(stats);
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch trial finder data");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    updateFilters(newFilters);
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    // Use the latest filters immediately (ref) to avoid stale reads
    await fetchTrialFinderData(false, false, filtersRef.current);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    const resetFilters = onResetFilters
      ? onResetFilters(filters, setFilters)
      : defaultFilters
        .filter((f) => f.key !== "country" && f.key !== "query")
        .map((f) =>
          f.key === "study_phase"
            ? { ...f, value: [], options: allStudyPhases }
            : f.key === "study_type"
              ? { ...f, value: [], options: allStudyTypes }
              : f.key === "trial_status"
                ? { ...f, value: [], options: allTrialStatuses }
                : f.key === "study_start_date"
                  ? {
                    ...f,
                    value: "",
                    min_date: minDateRange,
                    max_date: maxDateRange,
                  }
                  : { ...f, value: Array.isArray(f.value) ? [] : "" }
        );

    filtersRef.current = resetFilters;
    setFilters(resetFilters);
    if (typeof window !== "undefined") {
      localStorage.removeItem(filtersStorageKey);
    }
    setLoading(true);
    await fetchTrialFinderData(true, false, resetFilters);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    const updatedFilters = filters.map((f) =>
      f.key === key
        ? {
          ...f,
          value:
            f.type === "checkbox" ||
              f.type === "select" ||
              f.type === "autocomplete" ||
              f.type === "creatableautocomplete" ||
              f.type === "searchableautocomplete"
              ? []
              : f.type === "date" || f.type === "text"
                ? ""
                : f.type === "datetimerange"
                  ? { start_date_time: "", end_date_time: "" }
                  : f.type === "range"
                    ? [null, null]
                    : f.type === "number"
                      ? 0
                      : "",
          not: false,
        }
        : f
    );
    updateFilters(updatedFilters);
  };

  const fillPreciseFilters = (categorizedTerms: any) => {
    if (!categorizedTerms) return;

    setFilters((prev) =>
      prev.map((f) => {
        switch (f.key) {
          case "keyword":
            const keywordOptions = [];
            if (categorizedTerms?.conditions) {
              keywordOptions.push(
                ...categorizedTerms.conditions.map((condition: string) => ({
                  label: condition,
                  value: condition,
                  category: "Condition",
                }))
              );
            }
            if (categorizedTerms?.sponsors) {
              keywordOptions.push(
                ...categorizedTerms.sponsors.map((sponsor: string) => ({
                  label: sponsor,
                  value: sponsor,
                  category: "Sponsor",
                }))
              );
            }
            if (categorizedTerms?.facilities) {
              keywordOptions.push(
                ...categorizedTerms.facilities.map((facility: string) => ({
                  label: facility,
                  value: facility,
                  category: "Facility",
                }))
              );
            }
            if (categorizedTerms?.interventions) {
              keywordOptions.push(
                ...categorizedTerms.interventions.map(
                  (intervention: string) => ({
                    label: intervention,
                    value: intervention,
                    category: "Intervention",
                  })
                )
              );
            }
            if (categorizedTerms.nct_id) {
              keywordOptions?.push(
                ...categorizedTerms.nct_id.map((nctId: string) => ({
                  label: nctId,
                  value: nctId,
                  category: "NCT ID",
                }))
              );
            }
            return {
              ...f,
              options: keywordOptions,
            };
          case "study_phase":
            return {
              ...f,
              options: categorizedTerms.study_phase
                ? convertSingleOptions(categorizedTerms.study_phase)
                : f.options,
            };
          case "study_type":
            return {
              ...f,
              options: categorizedTerms.study_type
                ? convertSingleOptions(categorizedTerms.study_type)
                : f.options,
            };
          case "trial_status":
            return {
              ...f,
              options: categorizedTerms.trial_status
                ? convertSingleOptions(categorizedTerms.trial_status)
                : f.options,
            };
          case "gender":
            return {
              ...f,
              options: categorizedTerms.gender
                ? convertSingleOptions(categorizedTerms.gender)
                : f.options,
            };
          case "age_range":
            return {
              ...f,
              options: categorizedTerms.age_range
                ? convertSingleOptions(categorizedTerms.age_range)
                : f.options,
            };
          default:
            return f;
        }
      })
    );
  };

  const fillGraph = (responseData: any) => {
    if (!responseData) return;

    // Process sponsor data
    const sponsorData = Object.entries(responseData.sponsor_counts || {})
      .map(([name, value]) => ({ name, value: (value as number).toString() }))
      .sort((a, b) => parseInt(b.value) - parseInt(a.value));

    // Process phase data
    const phaseData = Object.entries(responseData.phase_counts || {})
      .map(([name, value]) => ({
        name:
          name === "NA"
            ? "Not Available"
            : name === "null"
              ? "Unknown"
              : name.replace("/", " / "),
        value: (value as number).toString(),
      }))
      .sort((a, b) => parseInt(b.value) - parseInt(a.value));

    // Study type data (use raw counts; donut will auto-calc percentages)
    const studyTypeData = Object.entries(
      responseData.study_type_counts || {}
    ).map(([name, value]) => ({
      name,
      value: (value as number).toString(),
    }));

    setDashboardData({
      totalSponsors: responseData.total_sponsors || 0,
      sponsorData,
      phaseData,
      studyTypeData,
    });
  };

  const handleRowSelectionChange = (
    newSelectedRows: Record<number, boolean>
  ) => {
    setSelectedRows(newSelectedRows);
  };

  // Derived flags for chart visibility
  const hasPhaseData =
    (dashboardData.phaseData || []).some(
      (item: any) => parseInt(item.value) > 0
    ) && (studyPhaseOptions.xaxis as any)?.categories?.length > 0;

  const hasStudyTypeData = (dashboardData.studyTypeData || []).some(
    (item: any) => parseInt(item.value) > 0
  );

  // Reusable empty state for charts
  function EmptyState({
    title,
    message,
    actionLabel,
    onAction,
    kind = "donut",
  }: {
    title: string;
    message?: string;
    actionLabel?: string;
    onAction?: () => void;
    kind?: "donut" | "bar";
  }) {
    const Icon = () =>
      kind === "bar" ? (
        // horizontal barchart icon
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="14" height="3" rx="1" />
          <rect x="3" y="10.5" width="10" height="3" rx="1" />
          <rect x="3" y="16" width="7" height="3" rx="1" />
        </svg>
      ) : (
        // donut chart icon
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 1010 10h-2a8 8 0 11-8-8V2z" />
          <path d="M12 2a1 1 0 011 1v9h9a1 1 0 110 2h-10a2 2 0 01-2-2V3a1 1 0 011-1z" />
        </svg>
      );

    return (
      <div className="w-full h-[180px] flex items-center justify-center">
        <div className="relative w-full h-full flex items-center justify-center rounded-xl border border-dashed border-border bg-gradient-to-br from-white to-gray-50 shadow-sm">
          <div className="absolute inset-0 rounded-xl pointer-events-none ring-1 ring-inset ring-gray-100" />
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <Icon />
            </div>
            <p className="text-sm font-medium text-foreground">{title}</p>
            {message && <p className="text-xs text-[#6b7280]">{message}</p>}
            {actionLabel && onAction && (
              <Button
                variant="tertiary"
                size="small"
                title={actionLabel}
                onClick={onAction}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <MainCard
        className="relative w-full flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        {showBreadcrumbs && breadcrumbLinks.length > 0 && (
          <Breadcrumbs links={breadcrumbLinks} />
        )}

        {/* Dashboard Charts */}
        {showCharts && dashboardData?.sponsorData?.length > 0 && (
          <div className="w-full mt-4">
            {/* Header Row */}
            <div className="flex flex-row justify-between items-center gap-4 h-full mb-4">
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-foreground">
                  Total Sponsors
                </h5>
                <h5 className="text-base font-semibold text-foreground">
                  {dashboardData.totalSponsors.toLocaleString()}
                </h5>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-foreground mb-1">
                  Study Phase
                </h5>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-foreground mb-1">
                  Study Type
                </h5>
              </div>
            </div>

            {/* Charts Row */}
            <div className="flex flex-row justify-between items-start gap-4 h-full">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  <ReactApexChart
                    key={`sponsor-${dashboardData.sponsorData
                      .map((i: any) => `${i.name}:${i.value}`)
                      .join("|")}`}
                    options={sponsorOptions}
                    series={sponsorSeries}
                    type="donut"
                    width={500}
                    height={200}
                  />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  {hasPhaseData ? (
                    <ReactApexChart
                      key={`phase-${dashboardData.phaseData
                        .map((i: any) => `${i.name}:${i.value}`)
                        .join("|")}`}
                      options={studyPhaseOptions}
                      series={studyPhaseSeries}
                      type="bar"
                      width={400}
                      height={200}
                    />
                  ) : (
                    <EmptyState
                      title="No study phase data"
                      message="Try broadening filters to see phase distribution."
                      actionLabel="Retry"
                      onAction={handleApplyFilters}
                      kind="bar"
                    />
                  )}
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  {hasStudyTypeData ? (
                    <ReactApexChart
                      key={`studyType-${dashboardData.studyTypeData
                        .map((i: any) => `${i.name}:${i.value}`)
                        .join("|")}`}
                      options={studyTypeOptions}
                      series={studyTypeSeries}
                      type="donut"
                      width={500}
                      height={200}
                    />
                  ) : (
                    <EmptyState
                      title="No study type data"
                      message="Adjust filters or refresh to load data."
                      actionLabel="Retry"
                      onAction={handleApplyFilters}
                      kind="donut"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <Table
          id={"trial-finder-table"}
          columns={columns}
          data={data}
          loading={loading}
          searchValue={search}
          onSearch={setSearch}
          pagination={pagination}
          // Removed country & query filters from UI
          filters={filters}
          buttons={buttons ? buttons(selectedRows, data) : undefined}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          onRemoveFilter={handleRemoveFilter}
          expandableRows={true}
          renderExpandedRow={(row) => <ExpandedRow row={row} />}
          selectableRows={showSelectableRows}
          selectedRows={showSelectableRows ? selectedRows : undefined}
          onRowSelectionChange={
            showSelectableRows ? handleRowSelectionChange : undefined
          }
        />
      </MainCard>
    </div>
  );
}
