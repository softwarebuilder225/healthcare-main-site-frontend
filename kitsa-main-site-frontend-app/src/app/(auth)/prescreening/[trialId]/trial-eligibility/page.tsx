"use client";
import React, { useState, useEffect, useCallback } from "react";

// UI Components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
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
          to: `/prescreening/${trialId}`,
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
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </MainCard>
      </div>
    );
  }

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          heading={
            preScreening
              ? `${preScreening.trial_identifier}: Trial Eligibility`
              : `Trial Eligibility`
          }
          links={breadcrumbLinks}
        />
        <div className="w-full space-y-6">
          {/* QueryBuilder section */}
          <div className="space-y-4">
            <QueryBuilder
              tableDefinitions={tableDefinitions}
              queryData={queryData}
              setQueryData={setQueryData}
              handleSaveFilter={handleSaveFilter}
              generateQueryString={generateAdvancedQueryString}
              isSaving={isSaving}
            />
          </div>

          {/* Criteria sections */}
          <div className="space-y-4">
            {/* Tabs + Save Weights Button */}
            <div className="flex items-center justify-between border-b border-gray-200">
              <div className="flex">
                {["Inclusion Criteria", "Exclusion Criteria"].map(
                  (label, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveTab(idx)}
                      className={`px-5 py-2 text-sm font-medium transition-colors focus:outline-none ${
                        activeTab === idx
                          ? "border-b-2 border-blue-600 text-blue-600"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}
              </div>
              <Button
                variant="primary"
                title="Save Weights"
                onClick={handleClickSaveWeights}
                disabled={!weightChanged}
              >
                Save Weights
              </Button>
            </div>

            {/* Header Row */}
            <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-t border-b border-gray-200">
              <div className="col-span-1">
                <h4 className="text-sm font-medium text-gray-900">Weights</h4>
              </div>
              <div className="col-span-4">
                <h4 className="text-sm font-medium text-gray-900">
                  Criteria Text
                </h4>
              </div>
              <div className="col-span-2">
                <h4 className="text-sm font-medium text-gray-900">
                  Query Mapping Relation
                </h4>
              </div>
              <div className="col-span-5">
                <h4 className="text-sm font-medium text-gray-900 text-center">
                  Queries
                </h4>
              </div>
            </div>

            {/* Inclusion Criteria Tab */}
            <TabPanel value={activeTab} index={0}>
              <div className="space-y-2">
                {updatedInCriteriaList?.map((criteria, index) => (
                  <MainCard key={index} className="p-4">
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-1">
                        <WeightSelector
                          value={criteria.criteria_weight_category || ""}
                          onChange={(newWeight) =>
                            handleInclusionWeightChange(
                              newWeight,
                              criteria?.criteria_id
                            )
                          }
                        />
                      </div>

                      <div className="col-span-4">
                        <p className="text-sm text-gray-700 pr-5">
                          {criteria?.criteria_text}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-sm text-gray-700 pr-5 line-clamp-3">
                          {criteria?.query_map}
                        </p>
                      </div>

                      <div className="col-span-5">
                        <div className="space-y-2">
                          {criteria?.queries.map((query, idx) => (
                            <div key={idx}>
                              <p className="text-sm text-gray-700">
                                {query.query_display_id && (
                                  <span className="font-semibold">
                                    {query.query_display_id}.
                                  </span>
                                )}{" "}
                                {query.query_text}
                              </p>
                              {idx < criteria.queries.length - 1 && (
                                <hr className="my-2 border-gray-200" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </MainCard>
                ))}
              </div>
            </TabPanel>

            {/* Exclusion Criteria Tab */}
            <TabPanel value={activeTab} index={1}>
              <div className="space-y-2">
                {updatedExCriteriaList?.map((criteria, index) => (
                  <MainCard key={index} className="p-4">
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-1">
                        <WeightSelector
                          value={criteria.criteria_weight_category || ""}
                          onChange={(newWeight) =>
                            handleExclusionWeightChange(
                              newWeight,
                              criteria?.criteria_id
                            )
                          }
                        />
                      </div>

                      <div className="col-span-4">
                        <p className="text-sm text-gray-700 pr-5">
                          {criteria?.criteria_text}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-sm text-gray-700 pr-5 line-clamp-3">
                          {criteria?.query_map}
                        </p>
                      </div>

                      <div className="col-span-5">
                        <div className="space-y-2">
                          {criteria?.queries.map((query, idx) => (
                            <div key={idx}>
                              <p className="text-sm text-gray-700">
                                <span className="font-semibold">
                                  {query.query_display_id}
                                </span>
                                . {query.query_text}
                              </p>
                              {idx < criteria.queries.length - 1 && (
                                <hr className="my-2 border-gray-200" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </MainCard>
                ))}
              </div>
            </TabPanel>
          </div>
        </div>
      </MainCard>
    </div>
  );
};

export default TrialEligibilityPage;
