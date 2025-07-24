import React, { useEffect, Fragment } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";

import ConditionRow from "./ConditionRow";
import LogicOperator from "./LogicOperator";
import Button from "@/components/ui/Button";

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

interface QueryBuilderProps {
  tableDefinitions: TableDefinitions;
  queryData: QueryData;
  setQueryData: (data: QueryData) => void;
  handleSaveFilter: () => void;
  generateQueryString: (
    conditions: Condition[],
    leftBrackets: number[],
    rightBrackets: number[],
    operators: string[]
  ) => string;
  isSaving?: boolean;
}

const QueryBuilder: React.FC<QueryBuilderProps> = ({
  tableDefinitions,
  queryData,
  setQueryData,
  handleSaveFilter,
  generateQueryString,
  isSaving = false,
}) => {
  const { conditions, operators, leftBrackets, rightBrackets } =
    queryData.query;

  const getInitialCondition = (): Condition => {
    return {
      table: "",
      column: "",
      columnType: "",
      comparator: "",
      value: "",
    };
  };

  // Add a new condition row
  const addCondition = () => {
    const newOperators = conditions.length === 0 ? [] : [...operators, "AND"];
    setQueryData({
      ...queryData,
      query: {
        ...queryData?.query,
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

    setQueryData({
      ...queryData,
      query: {
        ...queryData?.query,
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
  const updateCondition = (index: number, updatedCondition: Condition) => {
    const newConditions = [...conditions];
    newConditions[index] = updatedCondition;
    setQueryData({
      ...queryData,
      query: {
        ...queryData?.query,
        conditions: newConditions,
      },
    });
  };

  // Update a logical operator
  const updateOperator = (index: number, value: string) => {
    const newOperators = [...operators];
    newOperators[index] = value;

    setQueryData({
      ...queryData,
      query: {
        ...queryData?.query,
        operators: newOperators,
      },
    });
  };

  // Toggle left bracket
  const toggleLeftBracket = (index: number) => {
    if (leftBrackets.includes(index)) {
      setQueryData({
        ...queryData,
        query: {
          ...queryData?.query,
          leftBrackets: leftBrackets.filter((idx) => idx !== index),
        },
      });
    } else {
      setQueryData({
        ...queryData,
        query: {
          ...queryData?.query,
          leftBrackets: [...leftBrackets, index],
        },
      });
    }
  };

  // Toggle right bracket
  const toggleRightBracket = (index: number) => {
    if (rightBrackets.includes(index)) {
      setQueryData({
        ...queryData,
        query: {
          ...queryData?.query,
          rightBrackets: rightBrackets.filter((idx) => idx !== index),
        },
      });
    } else {
      setQueryData({
        ...queryData,
        query: {
          ...queryData?.query,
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
    setQueryData({
      ...queryData,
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

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-900">
          Patient Filtering Criteria
        </h2>
        <div>
          <Button
            variant="primary"
            title="Save Filter"
            onClick={handleSaveFilter}
            disabled={isSaving}
            endIcon={
              isSaving ? <LoadingOutlined className="animate-spin" /> : null
            }
          >
            {isSaving ? "Saving..." : "Save Filter"}
          </Button>
        </div>
      </div>

      {/* Query Display */}
      <div className="bg-[#F5F8FF] border border-[#E6E6E6] rounded-lg p-[12px] mb-4">
        <div className="text-sm text-gray-700">
          {queryData?.query_display ||
            "Your query will appear here as you build it"}
        </div>
      </div>

      {/* Table Headers */}
      <div className="grid grid-cols-12 gap-4 mb-2">
        <div className="col-span-1"></div>
        <div className="col-span-2">
          <span className="text-sm text-gray-500">Table</span>
        </div>
        <div className="col-span-2">
          <span className="text-sm text-gray-500">Column</span>
        </div>
        <div className="col-span-2">
          <span className="text-sm text-gray-500">Comparator</span>
        </div>
        <div className="col-span-2">
          <span className="text-sm text-gray-500">Value</span>
        </div>
        <div className="col-span-1"></div>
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
      <div className="flex justify-center my-4">
        <Button
          variant="primary"
          title="Add Condition"
          onClick={addCondition}
          endIcon={<PlusOutlined />}
        >
          Add Condition
        </Button>
      </div>
    </div>
  );
};

export default QueryBuilder;
