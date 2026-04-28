"use client";
import React, { useState, useEffect, useCallback } from "react";

// UI Components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import { showSuccessToast } from "@/components/ui/Toast";

// Custom Components
import QueryBuilder from "@/components/ui/advanced-filter/QueryBuilder";

// API Functions
import { getPrescreeningDetails } from "@/app/api/pre-screening";
import {
  filterEligibilityCriteria,
  saveEligibilityCriteria,
} from "@/app/api/pre-screening/criteria";
import {
  getCriteriaLocalQuery,
  saveCriteriaLocalQuery,
} from "@/app/api/pre-screening/criteria";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { PreScreeningDetails } from "@/types/prescreenings";
import WeightSelector from "@/components/ui/ie/WeightSelector";
import { TabPanel } from "@/components/ui/TabPanel";

// Types
interface BasicCriteria {
  adult?: string;
  child?: string;
  older_adult?: string;
  minimum_age?: number;
  maximum_age?: number;
  healthy_volunteers?: string;
  population?: string;
  gender?: string;
  gender_description?: string;
}

interface Query {
  query_display_id?: string;
  query_text: string;
}

interface Criteria {
  criteria_id: string;
  criteria_text: string;
  query_map: string;
  criteria_weight_category?: string;
  queries: Query[];
}

interface CriteriaDashboardResponse {
  version_id: number;
  basic_criteria: BasicCriteria;
  inclusion: Criteria[];
  exclusion: Criteria[];
}

interface Condition {
  table: string;
  column: string;
  columnType: string;
  comparator: string;
  value: string | string[];
}

interface QueryData {
  query_title?: string;
  query: {
    conditions: Condition[];
    leftBrackets: number[];
    rightBrackets: number[];
    operators: string[];
  };
  query_display?: string;
}

interface TableDefinitions {
  [key: string]: {
    display: string;
    columns: {
      [key: string]: {
        type: string;
        display: string;
      };
    };
  };
}

const TrialEligibilityPage = ({
  params,
}: {
  params: {
    trialId: number;
  };
}) => {
  const { trialId } = params;

  // Single loading state
  const [isLoading, setIsLoading] = useState(true);

  // State management
  const [basicCriteria, setBasicCriteria] = useState<BasicCriteria>({});
  const [smartmatchAge, setSmartmatchAge] = useState<string[]>([]);
  const [incriteriaList, setIncriteriaList] = useState<Criteria[]>([]);
  const [excriteriaList, setExcriteriaList] = useState<Criteria[]>([]);
  const [updatedInCriteriaList, setUpdatedInCriteriaList] = useState<
    Criteria[]
  >([]);
  const [updatedExCriteriaList, setUpdatedExCriteriaList] = useState<
    Criteria[]
  >([]);
  const [weightChanged, setWeightChanged] = useState(false);
  const [preScreening, setPreScreening] = useState<PreScreeningDetails | null>(
    null
  );

  // Query builder state
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [queryData, setQueryData] = useState<QueryData>({
    query_title: "Interim Criteria Local",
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
    query_display: "",
  });
  const [tableDefinitions, setTableDefinitions] = useState<TableDefinitions>(
    {}
  );

  // API Functions
  const fetchSmartMatchCriteria = async () => {
    const { data } = await filterEligibilityCriteria(trialId);

    setBasicCriteria(data.basic_criteria);
    setIncriteriaList(data?.inclusion || []);
    setExcriteriaList(data?.exclusion || []);
    setUpdatedInCriteriaList(data?.inclusion || []);
    setUpdatedExCriteriaList(data?.exclusion || []);
  };

  const fetchKitsaAdminIELocalQueries = async () => {
    const { data } = await getCriteriaLocalQuery(trialId);
    const { query_title = "", query, query_display = "" } = data;
    setQueryData({
      query_title,
      query_display,
      query: query || {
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
    });
  };

  const fetchVolunteersTable = async () => {
    const { tables = {} } = await websiteGeneralFilterValues({
      module: "volunteers_dashboard",
    });
    setTableDefinitions(tables);
  };

  const fetchTrialDetails = async () => {
    const { data } = await getPrescreeningDetails(trialId);
    setPreScreening(data);
  };

  // Fetch all data in parallel
  const fetchData = async () => {
    setIsLoading(true);

    try {
      await Promise.all([
        fetchSmartMatchCriteria(),
        fetchVolunteersTable(),
        fetchKitsaAdminIELocalQueries(),
        fetchTrialDetails(),
      ]);
    } catch (err: any) {
      console.error(err?.message || "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (trialId) {
      fetchData();
    }
  }, [trialId]);

  const saveKitsaAdminIELocalQueries = async () => {
    try {
      const payload = {
        trial_id: trialId,
        query_title: queryData?.query_title,
        query: queryData?.query,
        query_display: queryData?.query_display,
      };
      const responseData = await saveCriteriaLocalQuery(payload);
      showSuccessToast(responseData?.message || "Query saved successfully");
    } catch (err: any) {
      console.error(err.message || "Failed to save query");
    }
  };

  // Validation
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
      errors.push("brackets are not closed properly.");
      return errors;
    }

    if (conditions.length > 0 && conditions.length - 1 !== operators.length) {
      errors.push(
        "The number of operators should be the number of the conditions."
      );
      return errors;
    }

    for (let index = 0; index < conditions.length; index++) {
      const { table, column, comparator, value } = conditions[index];

      if (!table || !column || !comparator) {
        errors.push("Please fill the form fields.");
      }

      if (comparator !== "IS NULL" && comparator !== "IS NOT NULL" && !value) {
        errors.push("Value is not required for IS NULL or IS NOT NULL.");
      }

      if (comparator === "IN" || comparator === "NOT IN") {
        if (!Array.isArray(value)) {
          errors.push("Value should be array.");
        }
      }
    }

    return errors;
  };

  const handleSaveFilter = async () => {
    const errors = validateQuery(queryData);

    if (errors.length > 0) {
      console.error(errors.join("\n"));
      return;
    }

    setIsSaving(true);
    await saveKitsaAdminIELocalQueries();
    setIsSaving(false);
  };

  const generateAdvancedQueryString = useCallback(
    (
      conditions: Condition[],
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
            tableDefinitions[condition.table]?.columns[condition.column]
              ?.display;

          if (table && column) {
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

  useEffect(() => {
    if (
      JSON.stringify(incriteriaList) ===
      JSON.stringify(updatedInCriteriaList) &&
      JSON.stringify(excriteriaList) === JSON.stringify(updatedExCriteriaList)
    ) {
      setWeightChanged(false);
    } else {
      setWeightChanged(true);
    }
  }, [
    updatedInCriteriaList,
    updatedExCriteriaList,
    incriteriaList,
    excriteriaList,
  ]);

  const updateCriteriaWeight = (
    criteriaId: string,
    newWeight: string,
    criteriaType: "in" | "ex"
  ) => {
    if (criteriaType === "in") {
      const newInWeights = JSON.parse(JSON.stringify(updatedInCriteriaList));
      const indexToUpdate = newInWeights.findIndex(
        (criteria: Criteria) => criteria.criteria_id === criteriaId
      );
      if (indexToUpdate !== -1) {
        newInWeights[indexToUpdate] = {
          ...newInWeights[indexToUpdate],
          criteria_weight_category: newWeight || null,
        };
        setUpdatedInCriteriaList(newInWeights);
      }
    } else if (criteriaType === "ex") {
      const newExWeights = JSON.parse(JSON.stringify(updatedExCriteriaList));
      const indexToUpdate = newExWeights.findIndex(
        (criteria: Criteria) => criteria.criteria_id === criteriaId
      );
      if (indexToUpdate !== -1) {
        newExWeights[indexToUpdate] = {
          ...newExWeights[indexToUpdate],
          criteria_weight_category: newWeight || null,
        };
        setUpdatedExCriteriaList(newExWeights);
      }
    }
  };

  const handleInclusionWeightChange = (selectedOption: string, id: string) => {
    updateCriteriaWeight(id, selectedOption, "in");
  };

  const handleExclusionWeightChange = (selectedOption: string, id: string) => {
    updateCriteriaWeight(id, selectedOption, "ex");
  };

  const handleClickSaveWeights = async () => {
    const incriteriaWeights = updatedInCriteriaList.map((item) => ({
      criteria_id: item.criteria_id,
      criteria_weight_category: item.criteria_weight_category,
    }));
    const excriteriaWeights = updatedExCriteriaList.map((item) => ({
      criteria_id: item.criteria_id,
      criteria_weight_category: item.criteria_weight_category,
    }));
    const { status } = await saveEligibilityCriteria({
      trial_id: trialId,
      criteria_weights: {
        inclusion: incriteriaWeights,
        exclusion: excriteriaWeights,
      },
    });
    if (status === "success") {
      showSuccessToast("Successfully updated.");
      fetchSmartMatchCriteria();
    }
  };

  const breadcrumbLinks = preScreening
    ? [
      { title: "My PreScreenings", to: "/prescreening" },
      {
        title: preScreening.trial_identifier,
        to: `/prescreening/${trialId}/volunteers`,
      },
      {
        title: "Trial Eligibility",
      },
    ]
    : [
      {
        title: "My PreScreenings",
        to: "/prescreening",
      },
      {
        title: "Trial Eligibility",
      },
    ];

  // Show single loading state
  if (isLoading) {
    return (
      <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
        <MainCard
          className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
          border={true}
        >
          <div className="flex justify-center items-center w-full py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </MainCard>
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <Breadcrumbs links={breadcrumbLinks} />
      <PageHeader
        label="Pre-Screening"
        title={
          preScreening
            ? `${preScreening.trial_identifier}: Trial Eligibility`
            : "Trial Eligibility"
        }
      />
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <div className="space-y-6">

          {/* Query Builder card */}
          <div className="bg-card rounded-xl border border-border shadow-sm p-6">
            <h2 className="text-base font-semibold text-foreground mb-4">Local Query Builder</h2>
            <QueryBuilder
              tableDefinitions={tableDefinitions}
              queryData={queryData}
              setQueryData={setQueryData}
              handleSaveFilter={handleSaveFilter}
              generateQueryString={generateAdvancedQueryString}
              isSaving={isSaving}
            />
          </div>

          {/* Criteria card */}
          <div className="bg-card rounded-xl border border-border shadow-sm">
            {/* Tab bar */}
            <div className="flex items-center justify-between border-b border-border px-6">
              <div className="flex">
                {["Inclusion Criteria", "Exclusion Criteria"].map((label, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveTab(idx)}
                    className={`px-5 py-4 text-sm font-medium transition-colors focus:outline-none ${activeTab === idx
                        ? "border-b-2 border-primary text-primary"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {label}
                    <span
                      className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${activeTab === idx
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                        }`}
                    >
                      {idx === 0 ? updatedInCriteriaList.length : updatedExCriteriaList.length}
                    </span>
                  </button>
                ))}
              </div>
              <Button
                variant="secondary"
                title="Save Weights"
                onClick={handleClickSaveWeights}
                disabled={!weightChanged}
                className="rounded-full px-5"
              />
            </div>

            {/* Column headers */}
            <div className="flex gap-4 px-6 py-3 bg-background border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <div className="w-[160px] shrink-0">Weights</div>
              <div className="flex-1">Criteria Text</div>
              <div className="w-[60px] shrink-0 text-center">Map</div>
              <div className="flex-[2] text-center">Queries</div>
            </div>

            {/* Inclusion tab */}
            <TabPanel value={activeTab} index={0}>
              <div className="divide-y divide-border">
                {updatedInCriteriaList.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-muted-foreground">No inclusion criteria found.</p>
                ) : (
                  updatedInCriteriaList.map((criteria, index) => (
                    <div key={index} className="flex gap-4 px-6 py-4 hover:bg-background transition-colors">
                      <div className="w-[160px] shrink-0">
                        <WeightSelector
                          value={criteria.criteria_weight_category || ""}
                          onChange={(newWeight) =>
                            handleInclusionWeightChange(newWeight, criteria.criteria_id)
                          }
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground leading-relaxed">{criteria.criteria_text}</p>
                      </div>
                      <div className="w-[60px] shrink-0 flex justify-center pt-0.5">
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                          {criteria.query_map}
                        </span>
                      </div>
                      <div className="flex-[2] space-y-2">
                        {criteria.queries.map((query, idx) => (
                          <div key={idx}>
                            <p className="text-sm text-foreground leading-relaxed">
                              {query.query_display_id && (
                                <span className="font-semibold text-primary mr-1">{query.query_display_id}.</span>
                              )}
                              {query.query_text}
                            </p>
                            {idx < criteria.queries.length - 1 && (
                              <hr className="mt-2 border-border" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabPanel>

            {/* Exclusion tab */}
            <TabPanel value={activeTab} index={1}>
              <div className="divide-y divide-border">
                {updatedExCriteriaList.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-muted-foreground">No exclusion criteria found.</p>
                ) : (
                  updatedExCriteriaList.map((criteria, index) => (
                    <div key={index} className="flex gap-4 px-6 py-4 hover:bg-background transition-colors">
                      <div className="w-[160px] shrink-0">
                        <WeightSelector
                          value={criteria.criteria_weight_category || ""}
                          onChange={(newWeight) =>
                            handleExclusionWeightChange(newWeight, criteria.criteria_id)
                          }
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground leading-relaxed">{criteria.criteria_text}</p>
                      </div>
                      <div className="w-[60px] shrink-0 flex justify-center pt-0.5">
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                          {criteria.query_map}
                        </span>
                      </div>
                      <div className="flex-[2] space-y-2">
                        {criteria.queries.map((query, idx) => (
                          <div key={idx}>
                            <p className="text-sm text-foreground leading-relaxed">
                              {query.query_display_id && (
                                <span className="font-semibold text-primary mr-1">{query.query_display_id}.</span>
                              )}
                              {query.query_text}
                            </p>
                            {idx < criteria.queries.length - 1 && (
                              <hr className="mt-2 border-border" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabPanel>
          </div>
        </div>
      </MainCard>
    </div>
  );
};

export default TrialEligibilityPage;
