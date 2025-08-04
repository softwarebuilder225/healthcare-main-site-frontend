"use client";
import React, { useEffect, useState, useCallback } from "react";

import MainCard from "@/components/ui/MainCard";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Table from "@/components/ui/table/Table";
import NoteCell from "@/components/ui/table/cell/NoteCell";
import TagCell from "@/components/ui/table/cell/TagCell";
import VolunteerNameCell from "@/components/ui/table/cell/VolunteerNameCell";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { websiteGeneralFilterValues } from "@/app/api/common";
import {
  myVolunteersDashboard,
  myVolunteersQueryStructure,
  myVolunteersUpdateDetails,
  myVolunteersQuery,
  myVolunteersQueriesLoad,
  myVolunteersQueriesSave,
  myVolunteersQueriesDelete,
  myVolunteersQueriesEdit,
} from "@/app/api/volunteer";
import { convertOrgFilterOptions, convertSingleOptions } from "@/utils";
import { isSmo } from "@/hooks";
import QueryBuilderModal from "@/components/ui/advanced-filter/QueryBuilderModal";
import Button from "@/components/ui/Button";

export default function MyVolunteersPage() {
  const FILTERS_STORAGE_KEY = "my-volunteers-table-filters";
  const defaultFilters: FilterField[] = [
    ...(isSmo()
      ? [
          {
            key: "org",
            label: "Organization",
            chipLabel: "Organization",
            type: "autocomplete" as const,
            value: [],
            options: [],
          },
        ]
      : []),
    {
      key: "tags",
      label: "Tags",
      chipLabel: "Tags",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "search_notes",
      label: "Search Notes",
      chipLabel: "Notes",
      type: "text" as const,
      value: "",
      not: false,
      showNot: true,
    },
    {
      key: "days_last_seen",
      label: "Days Last Seen",
      chipLabel: "Days Last Seen",
      type: "number" as const,
      value: 0,
      min: 0,
      max: 10000,
    },
    {
      key: "age",
      label: "Age",
      chipLabel: "Age",
      type: "range" as const,
      value: [null, null],
      min: 0,
      max: 120,
      step: 1,
    },
    {
      key: "race",
      label: "Race",
      chipLabel: "Race",
      type: "autocomplete" as const,
      value: [],
      options: [],
    },
    {
      key: "ethnicity",
      label: "Ethnicity",
      chipLabel: "Ethnicity",
      type: "autocomplete" as const,
      value: [],
      options: [],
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
      key: "search_conditions",
      label: "Search Conditions",
      chipLabel: "Conditions",
      type: "text" as const,
      value: "",
      not: false,
      showNot: true,
    },
    {
      key: "search_patient_medications",
      label: "Search Patient Medications",
      chipLabel: "Patient Medications",
      type: "text" as const,
      value: "",
      not: false,
      showNot: true,
    },
    {
      key: "volunteer_id",
      label: "Volunteer ID",
      chipLabel: "Volunteer ID",
      type: "text" as const,
      value: "",
    },
    {
      key: "volunteer_name",
      label: "Volunteer Name",
      chipLabel: "Volunteer Name",
      type: "text" as const,
      value: "",
    },
  ];

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          return parsed.filters || defaultFilters;
        } catch {}
      }
    }
    return defaultFilters;
  });
  const [data, setData] = useState<any[]>([]);
  const columns = [
    ...(isSmo() ? [{ label: "Organization", accessor: "org_name" }] : []),
    {
      label: "Name",
      accessor: "volunteer_id",
      renderCell: (row: any) => (
        <VolunteerNameCell row={row} name={row.display_name || "NA"} />
      ),
      sortable: true,
    },
    { label: "Age", accessor: "age", sortable: true },
    { label: "Gender", accessor: "gender", sortable: true },
    { label: "Race", accessor: "display_race", sortable: true },
    { label: "Ethnicity", accessor: "display_ethnicity", sortable: true },
    {
      label: "Notes",
      accessor: "notes",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <NoteCell
          row={row}
          value={value}
          api={myVolunteersUpdateDetails}
          buildPayload={(row, notes) => ({
            volunteer_id: row.volunteer_id,
            notes,
            ...(row.org_id ? { org_id: row.org_id } : {}),
          })}
        />
      ),
      sortable: true,
      width: "500px",
    },
    {
      label: "Tags",
      accessor: "volunteer_list_names",
      editable: true,
      renderCell: (row: any, value: any, onEdit: (val: any) => void) => (
        <TagCell
          row={row}
          api={myVolunteersUpdateDetails}
          buildPayload={(row: any, tags: any) => ({
            volunteer_id: row.volunteer_id,
            volunteer_list_names: tags,
            ...(row.org_id ? { org_id: row.org_id } : {}),
          })}
          tagOptions={[]}
          onSave={onEdit}
          volunteerListNames={row.volunteer_list_names}
        />
      ),
      sortable: true,
    },
    { label: "Last Seen Date", accessor: "last_seen_datetime", sortable: true },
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

  const [tableDefinitions, setTableDefinitions] = useState<{
    [key: string]: {
      display: string;
      columns: {
        [key: string]: {
          type: string;
          display: string;
        };
      };
    };
  }>({});

  // QueryBuilderModal state variables
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [filterTableLoaded, setFilterTableLoaded] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [savedQueries, setSavedQueries] = useState<any[]>([]);

  interface QueryCondition {
    table: string;
    column: string;
    columnType: string;
    comparator: string;
    value: string | string[];
  }

  interface QueryData {
    query_title: string;
    query_display: string;
    query: {
      conditions: QueryCondition[];
      operators: string[];
      leftBrackets: number[];
      rightBrackets: number[];
    };
  }

  const initialQueryData: QueryData = {
    query_title: "",
    query: {
      conditions: [],
      leftBrackets: [],
      rightBrackets: [],
      operators: [],
    },
    query_display: "",
  };

  const [queryData, setQueryData] = useState<QueryData>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          return parsed.queryData || initialQueryData;
        } catch {}
      }
    }
    return initialQueryData;
  });
  const [newQueryData, setNewQueryData] = useState<QueryData & { id?: number }>(
    initialQueryData
  );
  const [advancedFilterQuery, setAdvancedFilterQuery] = useState<string>("");

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchTableDefinitions(),
          fetchFilterValues(),
          fetchMyVolunteers(false),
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
      await fetchMyVolunteers(false);
      setLoading(false);
    };

    fetchData();
  }, [pagination.page, pagination.pageSize]);

  const fetchTableDefinitions = async () => {
    try {
      const responseData = await myVolunteersQueryStructure();
      setTableDefinitions(responseData);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch table definitions");
    }
  };

  const fetchFilterValues = async () => {
    try {
      const responseData = await websiteGeneralFilterValues({
        module: "smart_match_trials_dashboard",
      });

      setFilters((prev) =>
        prev.map((f) => {
          switch (f.key) {
            case "org":
              return {
                ...f,
                options: convertOrgFilterOptions(responseData?.org_ids || []),
              };
            case "tags":
              return {
                ...f,
                options: convertSingleOptions(responseData?.list_names || []),
              };
            case "race":
              return {
                ...f,
                options: convertSingleOptions(
                  responseData?.display_races || []
                ),
              };
            case "ethnicity":
              return {
                ...f,
                options: convertSingleOptions(
                  responseData?.display_ethnicities || []
                ),
              };
            default:
              return f;
          }
        })
      );
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch filter values");
    }
  };

  const fetchMyVolunteers = async (isReset: boolean) => {
    console.log(filters);
    try {
      const payload = isReset
        ? {
            org_filter_list: [],
            volunteer_list_names: [],
            last_seen_days: 0,
            minimum_age: null,
            maximum_age: null,
            race: [],
            ethnicity: [],
            gender: [],
            notes: "",
            notes_not: false,
            conditions: "",
            conditions_not: false,
            medications: "",
            medications_not: "",
            volunteer_id: "",
            volunteer_name: "",
          }
        : {
            org_filter_list:
              filters
                .filter((f) => f.key === "org")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            volunteer_list_names:
              filters
                .filter((f) => f.key === "tags")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            last_seen_days:
              filters
                .filter((f) => f.key === "days_last_seen")
                .map((f) => f.value)[0] || 0,
            minimum_age:
              filters
                .filter((f) => f.key === "age")
                .map((f) => f.value[0])[0] || null,
            maximum_age:
              filters
                .filter((f) => f.key === "age")
                .map((f) => f.value[1])[0] || null,
            race:
              filters
                .filter((f) => f.key === "race")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            ethnicity:
              filters
                .filter((f) => f.key === "ethnicity")
                .map((f) => f.value)[0]
                ?.map((v: any) => v.value) || [],
            gender:
              filters
                .filter((f) => f.key === "gender")
                .map((f) => f.value)[0] || [],
            notes:
              filters
                .filter((f) => f.key === "search_notes")
                .map((f) => f.value)[0] || "",
            notes_not:
              filters
                .filter((f) => f.key === "search_notes")
                .map((f) => f.not)[0] || false,
            conditions:
              filters
                .filter((f) => f.key === "search_conditions")
                .map((f) => f.value)[0] || "",
            conditions_not:
              filters
                .filter((f) => f.key === "search_conditions")
                .map((f) => f.not)[0] || false,
            medications:
              filters
                .filter((f) => f.key === "search_patient_medications")
                .map((f) => f.value)[0] || "",
            medications_not:
              filters
                .filter((f) => f.key === "search_patient_medications")
                .map((f) => f.not)[0] || false,
            volunteer_id:
              filters
                .filter((f) => f.key === "volunteer_id")
                .map((f) => f.value)[0] || "",
            volunteer_name:
              filters
                .filter((f) => f.key === "volunteer_name")
                .map((f) => f.value)[0] || "",
          };
      const responseData = await myVolunteersDashboard({
        page: pagination.page - 1,
        limit: pagination.pageSize,
        ...payload,
      });

      setData(responseData.data);
      setPagination((p) => ({ ...p, total: responseData.total }));
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch my volunteers");
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      const existingData = localStorage.getItem(FILTERS_STORAGE_KEY);
      let existingParsed = {};
      if (existingData) {
        try {
          existingParsed = JSON.parse(existingData);
        } catch {}
      }
      localStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify({
          ...existingParsed,
          filters: newFilters,
        })
      );
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchMyVolunteers(false);
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    setQueryData(initialQueryData);
    if (typeof window !== "undefined") {
      localStorage.removeItem(FILTERS_STORAGE_KEY);
    }
    clearAdvancedFilterQuery();
    setLoading(true);
    await fetchMyVolunteers(true);
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? {
              ...f,
              value:
                f.type === "range"
                  ? [null, null]
                  : f.type === "checkbox" ||
                    f.type === "select" ||
                    f.type === "autocomplete"
                  ? []
                  : f.type === "number"
                  ? 0
                  : "",
              not: false,
            }
          : f
      )
    );
  };

  // QueryBuilderModal functions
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

  const validateQuery = (queryDataToValidate: any, noTitle = false) => {
    const errors: string[] = [];
    const {
      query_title,
      query: { conditions, leftBrackets, rightBrackets, operators },
    } = queryDataToValidate;

    if (!noTitle && query_title.trim() === "") {
      errors.push("Query Title is required.");
    }

    if (leftBrackets.length !== rightBrackets.length) {
      errors.push("The number of left and right brackets should be equal.");
    }
    if (
      leftBrackets.length > 0 &&
      leftBrackets[0] > rightBrackets[rightBrackets.length - 1]
    ) {
      errors.push("brackets are not closed properly.");
    }

    if (conditions.length - 1 !== operators.length) {
      errors.push(
        "The number of operators should be the number of the conditions."
      );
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

  const queryVolunteers = useCallback((queryDataToApply: any) => {
    setFilterTableLoaded(false);
    return myVolunteersQuery(queryDataToApply.query)
      .then(({ data, total }: any) => {
        setData(data);
        setPagination((p) => ({ ...p, total }));
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to query volunteers");
      })
      .finally(() => {
        setFilterTableLoaded(true);
      });
  }, []);

  const handleApplyQuery = (queryDataToApply: any, noTitle = true) => {
    const errors = validateQuery(queryDataToApply, noTitle);

    if (errors.length > 0) {
      showErrorToast(errors.join("\n"));
      return;
    }

    setQueryData(queryDataToApply);
    queryVolunteers(queryDataToApply).then(() => {
      setQueryModalOpen(false);
      if (!noTitle) {
        setNewQueryData(initialQueryData);
      }
    });
  };

  const handleSaveFilter = async () => {
    if (!newQueryData?.query_title || newQueryData.query_title.trim() === "") {
      setTitleError("Query Title is required");
      return;
    }

    setTitleError("");

    const errors = validateQuery(newQueryData);

    if (errors.length > 0) {
      showErrorToast(errors.join("\n"));
      return;
    }

    setIsSaving(true);
    if (isEditMode) {
      if (!newQueryData?.id) {
        setTitleError("Query ID is required for editing");
        setIsSaving(false);
        return;
      }

      const payload = {
        id: newQueryData.id,
        query_title: newQueryData?.query_title,
        query: newQueryData?.query,
        query_display: newQueryData?.query_display,
      };

      return myVolunteersQueriesEdit(payload)
        .then((responseData: any) => {
          showSuccessToast(
            responseData?.message || "Query updated successfully"
          );
          setSavedQueries((prevSavedQueries) =>
            prevSavedQueries.map((query) =>
              query.id === newQueryData?.id
                ? {
                    ...query,
                    query_title: newQueryData?.query_title,
                    query: newQueryData?.query,
                    query_display: newQueryData?.query_display,
                  }
                : query
            )
          );
          setNewQueryData(initialQueryData);
          setIsEditMode(false);
        })
        .catch((err: any) => {
          setTitleError(err.message);
        })
        .finally(() => {
          setIsSaving(false);
        });
    } else {
      const payload = {
        query_title: newQueryData?.query_title,
        query: newQueryData?.query,
        query_display: newQueryData?.query_display,
      };

      return myVolunteersQueriesSave(payload)
        .then((responseData: any) => {
          showSuccessToast("Query Saved Successfully");
          setSavedQueries([...savedQueries, responseData]);
          setNewQueryData(initialQueryData);
        })
        .catch((err: any) => {
          setTitleError(err.message);
        })
        .finally(() => {
          setIsSaving(false);
        });
    }
  };

  const clearAdvancedFilterQuery = () => {
    setQueryData(initialQueryData);
  };

  const handleVolunteersQueriesLoad = async (
    page: number,
    pageSize: number
  ) => {
    return myVolunteersQueriesLoad({
      page: page,
      limit: pageSize,
    })
      .then((responseData: any) => {
        setSavedQueries(responseData?.data || []);
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to load saved queries");
      });
  };

  const handleVolunteersQueriesDelete = async (id: string) => {
    setIsDeleting(true);
    setFilterTableLoaded(false);
    return myVolunteersQueriesDelete({ id: parseInt(id) })
      .then((responseData: any) => {
        showSuccessToast(responseData?.message || "Query deleted successfully");
        setSavedQueries((prevSavedQueries) =>
          prevSavedQueries.filter((query) => query.id !== id)
        );
      })
      .catch((err: any) => {
        showErrorToast(err?.message || "Failed to delete query");
      })
      .finally(() => {
        setIsDeleting(false);
        setFilterTableLoaded(true);
      });
  };

  const handleVolunteersQueriesEdit = async (queryToEdit: any) => {
    setNewQueryData(queryToEdit);
    setIsEditMode(true);
  };

  // Function to save queryData to localStorage
  const saveQueryDataToStorage = (newQueryData: QueryData) => {
    if (typeof window !== "undefined") {
      const existingData = localStorage.getItem(FILTERS_STORAGE_KEY);
      let existingParsed = {};
      if (existingData) {
        try {
          existingParsed = JSON.parse(existingData);
        } catch {}
      }
      localStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify({
          ...existingParsed,
          queryData: newQueryData,
        })
      );
    }
  };

  // Update advanced filter query when queryData changes
  useEffect(() => {
    const { conditions = [] } = queryData.query || {};

    if (conditions.length > 0) {
      handleApplyQuery(queryData);
    }
  }, [queryData]);

  // Save queryData to localStorage when it changes
  useEffect(() => {
    saveQueryDataToStorage(queryData);
  }, [queryData]);

  // Set advanced filter query string when queryData changes
  useEffect(() => {
    const { conditions, leftBrackets, rightBrackets, operators } =
      queryData.query;
    setAdvancedFilterQuery(
      generateAdvancedQueryString(
        conditions,
        leftBrackets,
        rightBrackets,
        operators
      )
    );
  }, [queryData, generateAdvancedQueryString]);

  const breadcrumbLinks = [
    { title: "My Volunteers", to: "/my-volunteers" },
    { title: "Dashboard" },
  ];

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      <MainCard
        className="relative w-full p-[20px] flex-1 overflow-scroll md:overflow-hidden"
        border={true}
      >
        <Breadcrumbs links={breadcrumbLinks} />
        <Table
          id={"my-volunteers-table"}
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
          clearAdvancedFilterQuery={clearAdvancedFilterQuery}
          advancedFilterQuery={advancedFilterQuery}
          advancedFilter={
            <button
              className="text-[#1677FF] font-medium text-[0.8125rem] px-2 py-1 rounded hover:text-[#0958d9] hover:bg-[#e6f4ff] transition-colors"
              onClick={() => setQueryModalOpen(true)}
              type="button"
            >
              Advanced Filter
            </button>
          }
          // ...other props as needed
        />

        {/* QueryBuilderModal */}
        <QueryBuilderModal
          open={queryModalOpen}
          filterTableLoaded={filterTableLoaded}
          setFilterTableLoaded={setFilterTableLoaded}
          titleError={titleError}
          setTitleError={setTitleError}
          tableDefinitions={tableDefinitions}
          newQueryData={newQueryData}
          setNewQueryData={setNewQueryData}
          savedQueries={savedQueries}
          isSaving={isSaving}
          isDeleting={isDeleting}
          isRunning={loading}
          isEditMode={isEditMode}
          onApply={handleApplyQuery}
          onClose={() => setQueryModalOpen(false)}
          generateQueryString={generateAdvancedQueryString}
          handleSaveFilter={handleSaveFilter}
          handleVolunteersQueriesLoad={handleVolunteersQueriesLoad}
          handleVolunteersQueriesDelete={handleVolunteersQueriesDelete}
          handleVolunteersQueriesEdit={handleVolunteersQueriesEdit}
        />
      </MainCard>
    </div>
  );
}
