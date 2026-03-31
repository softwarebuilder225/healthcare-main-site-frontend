"use client";

import React, { useState, useEffect, useCallback } from "react";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MainCard from "@/components/ui/MainCard";
import QueryBuilder from "@/components/ui/advanced-filter/QueryBuilder";
import {
  adminGetIEGlobalQueries,
  adminSaveIEGlobalQueries,
} from "@/app/api/kitsa-admin/ie/interim";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { QueryData, TableDefinitions } from "@/types/volunteer-query";
import CriteriaHeaderWithStages, {
  TrialInfoSimple,
} from "@/components/ui/ie/CriteriaHeaderWithStages";

const initialQueryData: QueryData = {
  query_title: "Interim Criteria Global",
  query: {
    conditions: [
      {
        table: "",
        column: "",
        columnType: "",
        comparator: "",
        value: "",
      },
    ],
    leftBrackets: [],
    rightBrackets: [],
    operators: [],
  },
};

export default function InterimCriteriaDashboard({
  params,
}: {
  params: { trial_id: number };
}) {
  const { trial_id } = params;

  // State management
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [queryData, setQueryData] = useState<QueryData>(initialQueryData);
  const [trialInfoSimple, setTrialInfoSimple] =
    useState<TrialInfoSimple | null>(null);
  const [tableDefinitions, setTableDefinitions] = useState<TableDefinitions>(
    {}
  );

  const fetchVolunteerTableStructure = async () => {
    try {
      const { tables = {} } = await websiteGeneralFilterValues({
        module: "volunteers_dashboard",
      });
      setTableDefinitions(tables);
    } catch (err: any) {
      console.error(err.message || "Failed to load volunteer table structure");
    }
  };

  // Fetch global queries
  const fetchIEGlobalQueries = async () => {
    try {
      const {
        trial_id: trialIdentifier,
        split_yn = false,
        query_mapped_yn = false,
        tags = [],
        notes = null,
        ...originalQueryData
      } = await adminGetIEGlobalQueries(trial_id);
      setQueryData(originalQueryData);
      setTrialInfoSimple({
        trial_identifier: trialIdentifier,
        split_yn,
        query_mapped_yn,
        tags,
        notes,
      });
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch IE global queries");
    }
  };

  // Save global queries
  const saveIEGlobalQueries = async () => {
    try {
      await adminSaveIEGlobalQueries({
        trial_id,
        query_title: queryData?.query_title,
        query: queryData?.query,
        query_display: queryData?.query_display,
      });

      showSuccessToast("Query saved successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to save query");
    }
  };

  // Initial data fetch
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await fetchVolunteerTableStructure();
      await fetchIEGlobalQueries();
      setLoading(false);
    };

    fetchData();
  }, [trial_id]);

  // Validate query before saving
  const validateQuery = ({
    query_title,
    query: { conditions, leftBrackets, rightBrackets, operators },
  }: QueryData) => {
    const errors: string[] = [];

    if (leftBrackets.length !== rightBrackets.length) {
      errors.push("The number of left and right brackets should be equal.");
      return errors;
    }

    if (
      leftBrackets.length > 0 &&
      leftBrackets[0] > rightBrackets[rightBrackets.length - 1]
    ) {
      errors.push("Brackets are not closed properly.");
      return errors;
    }

    if (conditions.length > 0 && conditions.length - 1 !== operators.length) {
      errors.push(
        "The number of operators should be equal to the number of conditions minus one."
      );
      return errors;
    }

    for (let index = 0; index < conditions.length; index++) {
      const { table, column, comparator, value } = conditions[index];

      if (!table || !column || !comparator) {
        errors.push(
          `Condition ${
            index + 1
          }: Please fill all required fields (table, column, comparator).`
        );
      }

      if (comparator !== "IS NULL" && comparator !== "IS NOT NULL" && !value) {
        errors.push(
          `Condition ${
            index + 1
          }: Value is required for the selected comparator.`
        );
      }

      if (comparator === "IN" || comparator === "NOT IN") {
        if (!Array.isArray(value)) {
          errors.push(
            `Condition ${
              index + 1
            }: Value should be an array for IN/NOT IN operators.`
          );
        }
      }
    }

    return errors;
  };

  // Handle save button click
  const handleSaveFilter = async () => {
    const errors = validateQuery(queryData);

    if (errors.length > 0) {
      showErrorToast(errors.join("\n"));
      return;
    }

    setIsSaving(true);
    await saveIEGlobalQueries();
    setIsSaving(false);
  };

  // Generate query string for display
  const generateAdvancedQueryString = useCallback(
    (
      conditions: any[],
      leftBrackets: number[],
      rightBrackets: number[],
      operators: string[]
    ) => {
      let query = "";

      if (Object.keys(tableDefinitions).length === 0) {
        return query;
      }

      conditions.forEach((condition, index) => {
        // Add left bracket if needed
        if (leftBrackets.includes(index)) {
          query += "(";
        }

        // Add the condition if complete
        if (condition.table && condition.column && condition.comparator) {
          const table = tableDefinitions[condition.table]?.display;
          const column =
            tableDefinitions[condition.table]?.columns?.[condition.column]
              ?.display;

          query += `${table}.${column} ${condition.comparator}`;

          // Add value if needed and not NULL operator
          if (
            !["IS NULL", "IS NOT NULL"].includes(condition.comparator) &&
            condition.value
          ) {
            if (
              condition.columnType === "string" ||
              condition.columnType === "date" ||
              condition.columnType === "datetime"
            ) {
              query += ` '${condition.value}'`;
            } else {
              query += ` ${condition.value}`;
            }
          }
        }

        // Add right bracket if needed
        if (rightBrackets.includes(index)) {
          query += ")";
        }

        // Add logical operator if not the last condition
        if (index < conditions.length - 1 && operators[index]) {
          query += ` ${operators[index]} `;
        }
      });

      return query;
    },
    [tableDefinitions]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 p-6">
      <CriteriaHeaderWithStages
        trialId={trial_id}
        trialIdentifier={
          trialInfoSimple ? trialInfoSimple.trial_identifier : null
        }
        split_yn={trialInfoSimple ? trialInfoSimple.split_yn : false}
        tags={trialInfoSimple ? trialInfoSimple.tags : []}
        notes={trialInfoSimple ? trialInfoSimple.notes : null}
        query_mapped_yn={
          trialInfoSimple ? trialInfoSimple.query_mapped_yn : false
        }
        currentStage="interim"
      />

      <MainCard>
        <QueryBuilder
          tableDefinitions={tableDefinitions}
          queryData={queryData}
          setQueryData={setQueryData}
          handleSaveFilter={handleSaveFilter}
          generateQueryString={generateAdvancedQueryString}
          isSaving={isSaving}
        />
      </MainCard>
    </div>
  );
}
