"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

import MainCard from "@/components/ui/MainCard";
import Chip from "@/components/ui/Chip";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import { showErrorToast } from "@/components/ui/Toast";
import ChipItems from "@/components/ui/ChipItems";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { trialFinderSmartSearch } from "@/app/api/my-protocols";
import { convertSingleOptions } from "@/utils";

// Dynamically import ApexCharts to avoid SSR issues
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

function ExpandedRow({ row }: { row: any }) {
  return (
    <div className="p-6 bg-gray-50">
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

export default function TrialFinderDashboardPage() {
  const FILTERS_STORAGE_KEY = "trial-finder-table-filters";

  const defaultFilters: FilterField[] = [
    {
      key: "query",
      label: "Query",
      chipLabel: "Query",
      type: "text" as const,
      value: "",
    },
    {
      key: "keyword",
      label: "",
      chipLabel: "Key Term",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Keywords, Trial ID, Trial Identifier",
    },
    {
      key: "conditions",
      label: "Conditions",
      chipLabel: "Conditions",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Conditions",
    },
    {
      key: "interventions",
      label: "Interventions",
      chipLabel: "Interventions",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Interventions",
    },
    {
      key: "sponsors",
      label: "Sponsors",
      chipLabel: "Sponsors",
      type: "creatableautocomplete" as const,
      value: [],
      options: [],
      placeholder: "Sponsors",
    },
    {
      key: "study_phase",
      label: "Study Phase",
      chipLabel: "Study Phase",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "study_type",
      label: "Study Type",
      chipLabel: "Study Type",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "trial_status",
      label: "Trial Status",
      chipLabel: "Trial Status",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "study_start_date",
      label: "Study Start Date",
      chipLabel: "Study Start Date",
      type: "date" as const,
      value: "",
      min_date: "",
      max_date: "",
    },
    {
      key: "age_range",
      label: "Age Range",
      chipLabel: "Age Range",
      type: "checkbox" as const,
      value: [],
      horizontal: false,
      options: [
        {
          label: "Child (Birth - 17)",
          value: "child",
        },
        {
          label: "Adult (18 - 64)",
          value: "adult",
        },
        {
          label: "Old Adult (65+)",
          value: "old",
        },
      ],
    },
    {
      key: "gender",
      label: "Gender",
      chipLabel: "Gender",
      type: "checkbox" as const,
      value: [],
      horizontal: true,
      options: [
        {
          label: "Male",
          value: "Male",
        },
        {
          label: "Female",
          value: "Female",
        },
        {
          label: "Other",
          value: "Other",
        },
      ],
    },
    {
      key: "country",
      label: "Country",
      chipLabel: "Country",
      type: "autocomplete" as const,
      value: [],
      options: [],
      placeholder: "Select...",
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
  const [allCountries, setAllCountries] = useState<any[]>([]);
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

  const columns = [
    {
      label: "Trial ID",
      accessor: "nct_id",
      renderCell: (row: any) => (
        <Link
          // href={`/trial-finder/details/${row.nct_id}`}
          href={`https://clinicaltrials.gov/study/${row.nct_id}`}
          target="_blank"
          className="text-[#1677FF] hover:underline cursor-pointer font-normal"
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
          {row.trial_identifier?.map((trialId: any, index: any) => (
            <Chip
              key={index}
              className="mr-2 mb-2"
              label={trialId}
              status={"tag"}
            />
          ))}
        </div>
      ),
      sortable: true,
      width: "500px",
    },
    { label: "Phase", accessor: "phase", sortable: true },
    {
      label: "Lead Sponsor",
      accessor: "lead_sponsor",
      sortable: true,
      width: "300px",
    },
    {
      label: "Conditions",
      accessor: "conditions",
      renderCell: (row: any) => (
        <div className="flex flex-wrap">
          <ChipItems
            size="small"
            items={row.conditions}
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
          ).toLocaleString()}%</span>
          </div>`;
        }
        return "";
      },
    },
    labels: dashboardData.studyTypeData.map((item: any) => {
      const value = parseInt(item.value);
      return value > 0 ? `${item.name} (${value})%` : `${item.name} (0)`;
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
        module: "trial_finder_dashboard",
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
            case "country":
              return {
                ...f,
                options: convertSingleOptions(responseData?.countries || []),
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
      setAllCountries(convertSingleOptions(responseData?.countries || []));
      setAllStudyPhases(convertSingleOptions(responseData?.study_phases || []));
      setAllStudyTypes(convertSingleOptions(responseData?.study_types || []));
      setAllTrialStatuses(
        convertSingleOptions(responseData?.trial_statuses || [])
      );
      setMinDateRange(responseData?.date_range?.min || "");
      setMaxDateRange(responseData?.date_range?.max || "");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchTrialFinderData = async (isReset: boolean, withQuery: boolean) => {
    console.log(filters);
    try {
      const ageParam = {
        adult:
          filters
            .find((f) => f.key === "age_range")
            ?.value?.includes("adult") || false,
        child:
          filters
            .find((f) => f.key === "age_range")
            ?.value?.includes("child") || false,
        older_adult:
          filters.find((f) => f.key === "age_range")?.value?.includes("old") ||
          false,
      };

      const payload = isReset
        ? {
            query: "",
            all_keywords: [],
            conditions: [],
            interventions: [],
            sponsors: [],
            study_phases: [],
            study_types: [],
            trial_statuses: [],
            gender: [],
            country: "",
            ...ageParam,
          }
        : {
            query: withQuery
              ? filters.find((f) => f.key === "query")?.value || ""
              : "",
            all_keywords:
              filters
                .filter((f) => f.key === "keyword")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            conditions:
              filters
                .filter((f) => f.key === "conditions")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            interventions:
              filters
                .filter((f) => f.key === "interventions")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            sponsors:
              filters
                .filter((f) => f.key === "sponsors")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            study_phases:
              filters
                .filter((f) => f.key === "study_phase")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            study_types:
              filters
                .filter((f) => f.key === "study_type")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            trial_statuses:
              filters
                .filter((f) => f.key === "trial_status")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            study_start_date:
              filters.find((f) => f.key === "study_start_date")?.value || "",
            gender: filters.find((f) => f.key === "gender")?.value || [],
            country:
              filters
                .filter((f) => f.key === "country")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            ...ageParam,
          };

      const responseData = await trialFinderSmartSearch({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData?.trials || []);
      setPagination((p) => ({ ...p, total: responseData?.total || 0 }));

      fillPreciseFilters(responseData?.extracted_entities);
      fillGraph(responseData?.statistics);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch trial finder data");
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
    await fetchTrialFinderData(false, false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(
      defaultFilters.map((f) =>
        f.key === "study_phase"
          ? { ...f, value: [], options: allStudyPhases }
          : f.key === "study_type"
          ? { ...f, value: [], options: allStudyTypes }
          : f.key === "trial_status"
          ? { ...f, value: [], options: allTrialStatuses }
          : f.key === "country"
          ? { ...f, value: [], options: allCountries }
          : f.key === "study_start_date"
          ? { ...f, value: "", min_date: minDateRange, max_date: maxDateRange }
          : f
      )
    );
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    setLoading(true);
    await fetchTrialFinderData(true, false);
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
    setFilters(updatedFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(updatedFilters));
    }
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

    // Process study type data with percentage calculations
    const studyTypeData = Object.entries(
      responseData.study_type_counts || {}
    ).map(([name, value]) => ({
      name,
      value: (
        ((value as number) /
          ((responseData.study_type_counts?.INTERVENTIONAL ?? 0) +
            (responseData.study_type_counts?.OBSERVATIONAL ?? 0))) *
        100
      ).toFixed(0),
    }));

    setDashboardData({
      totalSponsors: responseData.total_sponsors || 0,
      sponsorData,
      phaseData,
      studyTypeData,
    });
  };

  const breadcrumbLinks = [
    { title: "Trial Finder", to: "/trial-finder/dashboard" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />

        {/* Dashboard Charts */}
        {dashboardData?.sponsorData?.length > 0 && (
          <div className="w-full mt-4">
            {/* Header Row */}
            <div className="flex flex-row justify-between items-center gap-4 h-full mb-4">
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-[#262626]">
                  Total Sponsors
                </h5>
                <h5 className="text-base font-semibold text-[#262626]">
                  {dashboardData.totalSponsors.toLocaleString()}
                </h5>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-[#262626] mb-1">
                  Study Phase
                </h5>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center">
                <h5 className="text-base font-semibold text-[#262626] mb-1">
                  Study Type
                </h5>
              </div>
            </div>

            {/* Charts Row */}
            <div className="flex flex-row justify-between items-start gap-4 h-full">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  <ReactApexChart
                    options={sponsorOptions}
                    series={sponsorSeries}
                    type="donut"
                    width={550}
                    height={200}
                  />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  <ReactApexChart
                    options={studyPhaseOptions}
                    series={studyPhaseSeries}
                    type="bar"
                    width={550}
                    height={200}
                  />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center">
                  <ReactApexChart
                    options={studyTypeOptions}
                    series={studyTypeSeries}
                    type="donut"
                    width={550}
                    height={200}
                  />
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
          filters={filters.filter((item) => item.key !== "query")}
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
