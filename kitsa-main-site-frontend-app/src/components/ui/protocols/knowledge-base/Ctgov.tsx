"use client";
import React, { useState } from "react";
import { PlusOutlined, LoadingOutlined } from "@ant-design/icons";
import TrialFinderCommon from "@/components/ui/trial-finder/CommonComponent";
import { FilterField } from "@/types";
import { showSuccessToast, showErrorToast } from "@/components/ui/Toast";
import { addCtgovToKnowledgeBase } from "@/app/api/my-trials/apb";

interface CtgovProps {
  trialId: number;
  moduleId: number;
  deliverableId?: number;
  sectionId?: number;
}

export default function Ctgov({ trialId, moduleId, deliverableId, sectionId }: CtgovProps) {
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

  const [isAddingToKB, setIsAddingToKB] = useState(false);

  const handleAddToKnowledgeBase = async (
    selectedRows: Record<number, boolean>,
    data: any[]
  ) => {
    const selectedIndices = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );

    if (selectedIndices.length === 0) {
      console.error(
        "Please select at least one trial to add to knowledge base"
      );
      return;
    }

    const selectedTrials = selectedIndices.map((idx) => data[Number(idx)]);
    const nctIds = selectedTrials
      .map((trial) => trial?.nct_id)
      .filter((id) => id);

    if (nctIds.length === 0) {
      console.error("No valid trial IDs found in selected trials");
      return;
    }

    setIsAddingToKB(true);
    try {
      await addCtgovToKnowledgeBase({
        nct_ids: nctIds,
        trialId,
        moduleId,
        deliverableId,
        sectionId,
      });

      showSuccessToast(
        `Successfully added ${nctIds.length} trial(s) to knowledge base`
      );
    } catch (error: any) {
      showErrorToast(
        error?.message || "Failed to add trials to knowledge base"
      );
    } finally {
      setIsAddingToKB(false);
    }
  };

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

  const getTableButtons = (
    selectedRows: Record<number, boolean>,
    data: any[]
  ) => {
    const selectedIndices = Object.keys(selectedRows).filter(
      (key) => selectedRows[Number(key)]
    );
    const hasSelection = selectedIndices.length > 0;

    const buttons = [
      {
        icon: isAddingToKB ? <LoadingOutlined className="h-3.5 w-3.5" /> : <PlusOutlined className="h-3.5 w-3.5" />,
        onClick: () => {
          if (hasSelection && !isAddingToKB) {
            handleAddToKnowledgeBase(selectedRows, data);
          }
        },
        ariaLabel: "add-to-knowledge-base",
        title: "Add to Knowledge Base",
        size: "small",
        className: "gap-1.5 text-xs rounded-full px-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0 shadow-none font-medium",
        disabled: !hasSelection || isAddingToKB,
        isLoading: isAddingToKB,
      },
    ];

    return buttons;
  };

  return (
    <TrialFinderCommon
      filtersStorageKey={FILTERS_STORAGE_KEY}
      defaultFilters={defaultFilters}
      module="trial_finder_dashboard"
      showBreadcrumbs={false}
      showCharts={true}
      showSelectableRows={true}
      containerClassName="flex-1 font-roboto"
      buttons={getTableButtons}
      buildPayload={buildPayload}
    />
  );
}
