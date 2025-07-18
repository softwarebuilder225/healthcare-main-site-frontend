"use client";
import React, { useEffect, Fragment } from "react";
import {
  PlusOutlined,
  LoadingOutlined,
  CloseOutlined,
} from "@ant-design/icons";

import ConditionRow from "./ConditionRow";
import LogicOperator from "./LogicOperator";
import SavedFilterTable from "./SavedFilterTable";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

interface SavedQuery {
  id: string;
  query_title: string;
  query_display: string;
}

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

interface QueryBuilderModalProps {
  open: boolean;
  filterTableLoaded: boolean;
  setFilterTableLoaded: (loaded: boolean) => void;
  titleError: string;
  setTitleError: (error: string) => void;
  tableDefinitions: {
    [key: string]: {
      display: string;
      columns: {
        [key: string]: {
          type: string;
          display: string;
        };
      };
    };
  };
  newQueryData: QueryData;
  setNewQueryData: (data: QueryData) => void;
  savedQueries: SavedQuery[];
  isSaving: boolean;
  isDeleting: boolean;
  isRunning: boolean;
  isEditMode: boolean;
  onClose: () => void;
  onApply: (query: QueryData | SavedQuery, isNew: boolean) => void;
  generateQueryString: (
    conditions: QueryCondition[],
    leftBrackets: number[],
    rightBrackets: number[],
    operators: string[]
  ) => string;
  handleSaveFilter: () => void;
  handleVolunteersQueriesLoad: (
    page: number,
    pageSize: number
  ) => Promise<void>;
  handleVolunteersQueriesDelete: (id: string) => void;
  handleVolunteersQueriesEdit: (query: SavedQuery) => void;
}

const QueryBuilderModal: React.FC<QueryBuilderModalProps> = ({
  open,
  filterTableLoaded,
  setFilterTableLoaded,
  titleError,
  setTitleError,
  tableDefinitions,
  newQueryData,
  setNewQueryData,
  savedQueries,
  isSaving,
  isDeleting,
  isRunning,
  isEditMode,
  onClose,
  onApply,
  generateQueryString,
  handleSaveFilter,
  handleVolunteersQueriesLoad,
  handleVolunteersQueriesDelete,
  handleVolunteersQueriesEdit,
}) => {
  const { conditions, operators, leftBrackets, rightBrackets } =
    newQueryData.query;

  const getInitialCondition = (): QueryCondition => {
    return {
      table: "",
      column: "",
      columnType: "",
      comparator: "",
      value: "",
    };
  };

  const handleChangeQueryTitle = (
    e: React.ChangeEvent<HTMLInputElement> | string
  ) => {
    const value = typeof e === "string" ? e : e.target?.value ?? "";
    setNewQueryData({
      ...newQueryData,
      query_title: value,
    });
  };

  // Add a new condition row
  const addCondition = () => {
    const newOperators = conditions.length === 0 ? [] : [...operators, "AND"];
    setNewQueryData({
      ...newQueryData,
      query: {
        ...newQueryData?.query,
        conditions: [...conditions, getInitialCondition()],
        operators: newOperators,
      },
    });
  };

  // Delete a condition row
  const deleteCondition = (index: number) => {
    const newConditions = conditions.filter((_, i) => i !== index);
    let newOperators = [...operators];

    if (operators.length > 0 && index >= 0 && index < newOperators.length) {
      newOperators.splice(index, 1);

      if (newConditions.length <= 1) {
        newOperators = [];
      }
    } else if (index === conditions.length - 1) {
      // if the last condition is deleted, need to delete the last operator
      newOperators.pop();
    }

    setNewQueryData({
      ...newQueryData,
      query: {
        ...newQueryData?.query,
        conditions: newConditions,
        operators: newOperators,
        leftBrackets: leftBrackets
          .filter((idx) => idx !== index)
          .map((idx) => (idx > index ? idx - 1 : idx)),
        rightBrackets: rightBrackets
          .filter((idx) => idx !== index)
          .map((idx) => (idx > index ? idx - 1 : idx)),
      },
    });
  };

  // Update a condition
  const updateCondition = (index: number, updatedCondition: QueryCondition) => {
    const newConditions = [...conditions];
    newConditions[index] = updatedCondition;

    setNewQueryData({
      ...newQueryData,
      query: {
        ...newQueryData?.query,
        conditions: newConditions,
      },
    });
  };

  // Update a logical operator
  const updateOperator = (index: number, value: string) => {
    const newOperators = [...operators];
    newOperators[index] = value;

    setNewQueryData({
      ...newQueryData,
      query: {
        ...newQueryData?.query,
        operators: newOperators,
      },
    });
  };

  // Toggle left bracket
  const toggleLeftBracket = (index: number) => {
    if (leftBrackets.includes(index)) {
      setNewQueryData({
        ...newQueryData,
        query: {
          ...newQueryData?.query,
          leftBrackets: leftBrackets.filter((idx) => idx !== index),
        },
      });
    } else {
      setNewQueryData({
        ...newQueryData,
        query: {
          ...newQueryData?.query,
          leftBrackets: [...leftBrackets, index],
        },
      });
    }
  };

  // Toggle right bracket
  const toggleRightBracket = (index: number) => {
    if (rightBrackets.includes(index)) {
      setNewQueryData({
        ...newQueryData,
        query: {
          ...newQueryData?.query,
          rightBrackets: rightBrackets.filter((idx) => idx !== index),
        },
      });
    } else {
      setNewQueryData({
        ...newQueryData,
        query: {
          ...newQueryData?.query,
          rightBrackets: [...rightBrackets, index],
        },
      });
    }
  };

  // Build query display
  useEffect(() => {
    let query = generateQueryString(
      conditions,
      leftBrackets,
      rightBrackets,
      operators
    );
    setNewQueryData({
      ...newQueryData,
      query_display: query,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    conditions,
    operators,
    leftBrackets,
    rightBrackets,
    tableDefinitions,
    generateQueryString,
  ]);

  const handleRunFilter = () => {
    onApply(newQueryData, true);
  };

  const handleRunSavedFilter = (savedQuery: SavedQuery) => {
    onApply(savedQuery, false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-7xl sm:w-full">
          <div className="relative p-8">
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute right-5 top-5 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <CloseOutlined className="w-5 h-5" />
            </button>

            <div className="space-y-6">
              {/* Header */}
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isEditMode ? "Edit Filter" : "Create New Filter"}
                </h2>
                <p className="mt-2 text-[#212121] text-sm">
                  Please select the columns/values and start to build the
                  condition to filter the patients
                </p>
              </div>

              {/* Query Title and Action Buttons */}
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div className="flex-1 max-w-md">
                  <label className="block text-sm text-[#9e9e9e] mb-2">
                    Query Title
                  </label>
                  <TextField
                    error={titleError !== ""}
                    helperText={titleError}
                    value={newQueryData?.query_title}
                    disabled={isEditMode}
                    onChange={(e) => {
                      handleChangeQueryTitle(e);
                      if (e.target.value.trim() !== "") {
                        setTitleError("");
                      }
                    }}
                    variant="outlined"
                    className="w-full"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="primary"
                    title="Save Filter"
                    onClick={handleSaveFilter}
                    disabled={isSaving}
                    endIcon={isSaving ? <LoadingOutlined /> : undefined}
                  />
                  <Button
                    variant="primary"
                    title="Run Filter"
                    onClick={handleRunFilter}
                    disabled={isRunning}
                    endIcon={isRunning ? <LoadingOutlined /> : undefined}
                  />
                </div>
              </div>

              {/* Query Display */}
              <div className="bg-blue-50 border border-gray-200 rounded-lg p-[12px]">
                <p className="text-[#212121] text-sm">
                  {newQueryData?.query_display ||
                    "Your query will appear here as you build it"}
                </p>
              </div>

              {/* Table Headers */}
              <div className="flex mb-1">
                <div className="w-[4.17%]"></div>{" "}
                {/* xs={0.5} = 0.5/12 = 4.17% */}
                <div className="w-[22.08%] px-1">
                  {" "}
                  {/* xs={2.65} = 2.65/12 = 22.08% */}
                  <span className="text-sm text-[#9E9E9E]">Table</span>
                </div>
                <div className="w-[22.08%] px-1">
                  {" "}
                  {/* xs={2.65} = 2.65/12 = 22.08% */}
                  <span className="text-sm text-[#9E9E9E]">Column</span>
                </div>
                <div className="w-[22.08%] px-1">
                  {" "}
                  {/* xs={2.65} = 2.65/12 = 22.08% */}
                  <span className="text-sm text-[#9E9E9E]">Comparator</span>
                </div>
                <div className="w-[22.08%] px-1">
                  {" "}
                  {/* xs={2.65} = 2.65/12 = 22.08% */}
                  <span className="text-sm text-[#9E9E9E]">Value</span>
                </div>
                <div className="w-[4.17%]"></div>{" "}
                {/* xs={0.5} = 0.5/12 = 4.17% */}
                <div className="w-[3.33%]"></div>{" "}
                {/* xs={0.4} = 0.4/12 = 3.33% */}
              </div>

              {/* Condition Rows */}
              {conditions.map((condition, index) => (
                <Fragment key={index}>
                  <ConditionRow
                    tableDefinitions={tableDefinitions}
                    rowData={condition}
                    onUpdate={(updatedCondition) =>
                      updateCondition(index, updatedCondition)
                    }
                    onDelete={() => deleteCondition(index)}
                    canDelete={true}
                    index={index}
                    leftBrackets={leftBrackets}
                    rightBrackets={rightBrackets}
                    toggleLeftBracket={toggleLeftBracket}
                    toggleRightBracket={toggleRightBracket}
                  />
                  {index < conditions.length - 1 && (
                    <div className="flex justify-center my-4">
                      <LogicOperator
                        value={operators[index]}
                        index={index}
                        onChange={updateOperator}
                      />
                    </div>
                  )}
                </Fragment>
              ))}

              {/* Add Condition Button */}
              <div className="flex justify-center">
                <Button
                  variant="primary"
                  title="Add Condition"
                  onClick={addCondition}
                  startIcon={<PlusOutlined />}
                />
              </div>

              {/* Saved Filters Table */}
              <SavedFilterTable
                loaded={filterTableLoaded}
                setLoaded={setFilterTableLoaded}
                savedQueries={savedQueries}
                isDeleting={isDeleting}
                handleVolunteersQueriesDelete={handleVolunteersQueriesDelete}
                handleVolunteersQueriesLoad={handleVolunteersQueriesLoad}
                handleVolunteersQueriesEdit={handleVolunteersQueriesEdit}
                handleRunSavedFilter={handleRunSavedFilter}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueryBuilderModal;
