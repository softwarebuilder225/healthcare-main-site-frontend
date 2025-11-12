"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";

// UI Components
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

// Custom Components
import QueryBuilder from "@/components/ui/advanced-filter/QueryBuilder";

// API Functions
import { myTrialsCriteriaDashboard } from "@/app/api/my-trials";
import {
  kaIELocalQueriesLoad,
  kaIELocalQueriesSave,
} from "@/app/api/kitsa-admin";
import { websiteGeneralFilterValues } from "@/app/api/common";

// Utils
import { weightOptions } from "@/constants/prescreening";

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

  // Loading states
  const [queryBuilderLoading, setQueryBuilderLoading] = useState(true);
  const [criteriaLoading, setCriteriaLoading] = useState(true);

  // State management
  const [versionId, setVersionId] = useState(1);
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

  // Query builder state
  const [isSaving, setIsSaving] = useState(false);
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
  const smartmatchCriteriaDashboardApi = async (data: any) => {
    try {
      const responseData: CriteriaDashboardResponse =
        await myTrialsCriteriaDashboard(data);

      setVersionId(responseData.version_id || 1);
      setBasicCriteria(responseData.basic_criteria);

      const smartAgeList = [
        responseData.basic_criteria?.adult === "t" ||
        responseData.basic_criteria?.adult === "true"
          ? "Adult"
          : null,
        responseData.basic_criteria?.child === "t" ||
        responseData.basic_criteria?.child === "true"
          ? "Child"
          : null,
        responseData.basic_criteria?.older_adult === "t" ||
        responseData.basic_criteria?.older_adult === "true"
          ? "Old Adult"
          : null,
      ].filter((element) => element !== null) as string[];

      setSmartmatchAge(smartAgeList);
      setIncriteriaList(responseData?.inclusion || []);
      setExcriteriaList(responseData?.exclusion || []);
      setUpdatedInCriteriaList(responseData?.inclusion || []);
      setUpdatedExCriteriaList(responseData?.exclusion || []);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to load criteria dashboard");
    }
  };

  const fetchKitsaAdminIELocalQueries = async () => {
    try {
      const payload = {
        trial_id: trialId,
        version_id: parseInt(versionId.toString(), 10),
      };
      const responseData = await kaIELocalQueriesLoad(payload);

      if (Object.keys(responseData).length > 0) {
        setQueryData(responseData);
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to load local queries");
    }
  };

  const saveKitsaAdminIELocalQueries = async () => {
    try {
      const payload = {
        trial_id: trialId,
        version_id: parseInt(versionId.toString(), 10),
        query_title: queryData?.query_title,
        query: queryData?.query,
        query_display: queryData?.query_display,
      };
      const responseData = await kaIELocalQueriesSave(payload);
      showSuccessToast(responseData?.message || "Query saved successfully");
    } catch (err: any) {
      showErrorToast(err.message || "Failed to save query");
    }
  };

  const fetchVolunteersTable = async () => {
    try {
      const { tables = {} } = await websiteGeneralFilterValues({
        module: "volunteers_dashboard",
      });
      setTableDefinitions(tables);
    } catch (err: any) {
      showErrorToast(err.message || "Failed to load volunteer table structure");
    }
  };

  const fetchData = async () => {
    setQueryBuilderLoading(true);
    setCriteriaLoading(true);

    // Load criteria data
    await smartmatchCriteriaDashboardApi({ nct_id: trialId });
    setCriteriaLoading(false);

    // Load query builder data
    await fetchVolunteersTable();
    await fetchKitsaAdminIELocalQueries();
    setQueryBuilderLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Validation
  const validateQuery = ({
    query_title,
    query: { conditions, leftBrackets, rightBrackets, operators },
  }: QueryData) => {
    const errors: string[] = [];

    if (query_title?.trim() === "") {
      errors.push("Query Title is required.");
      return errors;
    }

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
      showErrorToast(errors.join("\n"));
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

  const handleInclusionWeightChange = (selectedOption: any, id: string) => {
    updateCriteriaWeight(id, selectedOption?.value || "", "in");
  };

  const handleExclusionWeightChange = (selectedOption: any, id: string) => {
    updateCriteriaWeight(id, selectedOption?.value || "", "ex");
  };

  const handleClickSaveWeights = () => {
    const incriteriaWeights = updatedInCriteriaList.map((item) => ({
      criteria_id: item.criteria_id,
      criteria_weight_category: item.criteria_weight_category,
    }));
    const excriteriaWeights = updatedExCriteriaList.map((item) => ({
      criteria_id: item.criteria_id,
      criteria_weight_category: item.criteria_weight_category,
    }));
    smartmatchCriteriaDashboardApi({
      nct_id: trialId,
      version_id: versionId,
      criteria_weights: {
        inclusion: incriteriaWeights,
        exclusion: excriteriaWeights,
      },
    });
  };

  const breadcrumbLinks = [
    { title: "My Trials", to: "/" },
    { title: trialId.toString(), to: `/my-trials/details/${trialId}` },
    { title: "Trial Eligibility" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-x-auto md:overflow-x-visible"
        border={true}
      >
        <Breadcrumbs
          heading={`Trial Eligibility (${trialId}) / Version ID: ${versionId}`}
          links={breadcrumbLinks}
        />
        <div className="w-full space-y-6">
          {/* QueryBuilder section */}
          <div className="space-y-4">
            {queryBuilderLoading ? (
              <div className="flex justify-center items-center w-full py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <QueryBuilder
                tableDefinitions={tableDefinitions}
                queryData={queryData}
                setQueryData={setQueryData}
                handleSaveFilter={handleSaveFilter}
                generateQueryString={generateAdvancedQueryString}
                isSaving={isSaving}
              />
            )}
          </div>

          {/* Criteria sections */}
          {criteriaLoading ? (
            <div className="flex justify-center items-center w-full py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Save Weights Button */}
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  title="Save Weights"
                  onClick={handleClickSaveWeights}
                  disabled={!weightChanged}
                >
                  Save Weights
                </Button>
              </div>

              {/* Inclusion Criteria */}
              <div className="space-y-4">
                <h3 className="text-base font-medium text-gray-900">
                  Inclusion Criteria
                </h3>

                {/* Header Row */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-t border-b border-gray-200">
                  <div className="col-span-1">
                    <h4 className="text-sm font-medium text-gray-900">
                      Weights
                    </h4>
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

                {/* Criteria Items */}
                {updatedInCriteriaList?.map((criteria, index) => (
                  <MainCard key={index} className="p-4">
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-1">
                        <Select
                          value={
                            weightOptions?.find(
                              (option) =>
                                option.id === criteria?.criteria_weight_category
                            ) || null
                          }
                          onChange={(selectedOption) =>
                            handleInclusionWeightChange(
                              selectedOption,
                              criteria?.criteria_id
                            )
                          }
                          options={[
                            { value: "", label: "None" },
                            ...(weightOptions?.map((weight) => ({
                              value: weight.id,
                              label: weight.label,
                            })) || []),
                          ]}
                          className="w-28"
                          placeholder="None"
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

              {/* Exclusion Criteria */}
              <div className="space-y-4">
                <h3 className="text-base font-medium text-gray-900">
                  Exclusion Criteria
                </h3>

                {/* Header Row */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-t border-b border-gray-200">
                  <div className="col-span-1">
                    <h4 className="text-sm font-medium text-gray-900">
                      Weights
                    </h4>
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

                {/* Criteria Items */}
                {updatedExCriteriaList?.map((criteria, index) => (
                  <MainCard key={index} className="p-4">
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-1">
                        <Select
                          value={
                            weightOptions?.find(
                              (option) =>
                                option.id === criteria?.criteria_weight_category
                            ) || null
                          }
                          onChange={(selectedOption) =>
                            handleExclusionWeightChange(
                              selectedOption,
                              criteria?.criteria_id
                            )
                          }
                          options={[
                            { value: "", label: "None" },
                            ...(weightOptions?.map((weight) => ({
                              value: weight.id,
                              label: weight.label,
                            })) || []),
                          ]}
                          className="w-28"
                          placeholder="None"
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

              {/* Basic Criteria */}
              <div className="space-y-4">
                <hr className="border-gray-200" />
                <h3 className="text-base font-medium text-gray-900">
                  Basic Criteria
                </h3>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">
                        Ages Eligible for Study:
                      </span>
                      {basicCriteria?.minimum_age &&
                        basicCriteria?.maximum_age && (
                          <span className="text-sm text-gray-700">
                            {typeof basicCriteria?.maximum_age === "number"
                              ? `${basicCriteria?.minimum_age} to ${basicCriteria?.maximum_age}`
                              : `${
                                  basicCriteria?.minimum_age
                                } and older (${smartmatchAge.join(", ")})`}
                          </span>
                        )}
                    </div>

                    {basicCriteria?.healthy_volunteers && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          Accepts Healthy Volunteers:
                        </span>
                        <span className="text-sm text-gray-700">
                          {basicCriteria?.healthy_volunteers}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4">
                    {basicCriteria?.population && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          Study Population:
                        </span>
                        <span className="text-sm text-gray-700">
                          {basicCriteria?.population}
                        </span>
                      </div>
                    )}

                    {basicCriteria?.gender && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          Sexes Eligible Study:
                        </span>
                        <span className="text-sm text-gray-700">
                          {basicCriteria?.gender}
                        </span>
                      </div>
                    )}

                    {basicCriteria?.gender_description && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          Gender Description:
                        </span>
                        <span className="text-sm text-gray-700">
                          {basicCriteria?.gender_description}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </MainCard>
    </div>
  );
};

export default TrialEligibilityPage;
