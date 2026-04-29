"use client";
import React from "react";
import TrialFinderCommon, {
  TrialFinderCommonProps,
} from "@/components/ui/trial-finder/CommonComponent";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageHeader from "@/components/ui/PageHeader";
import { FilterField } from "@/types";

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

  const buildPayload = (
    filters: FilterField[],
    isReset: boolean,
    withQuery: boolean,
    ageParam: any
  ) => {
    if (isReset) {
      return {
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
      };
    }

    return {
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
  };

  const breadcrumbLinks = [
    { title: "Trial Finder", to: "/trial-finder/dashboard" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader label="Trial Finder" title="Dashboard" />
      <TrialFinderCommon
        filtersStorageKey={FILTERS_STORAGE_KEY}
        defaultFilters={defaultFilters}
        module="trial_finder_dashboard"
        showBreadcrumbs={false}
        showCharts={true}
        showSelectableRows={false}
        containerClassName=""
        buildPayload={buildPayload}
      />
    </div>
  );
}
