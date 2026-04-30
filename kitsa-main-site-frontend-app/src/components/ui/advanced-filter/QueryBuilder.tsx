import React, { useEffect, Fragment } from "react";
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";

import ConditionRow from "./ConditionRow";
import LogicOperator from "./LogicOperator";
import Button from "@/components/ui/Button";
import {
  TableDefinitions,
  QueryData,
  QueryCondition,
} from "@/types/volunteer-query";

interface QueryBuilderProps {
  tableDefinitions: TableDefinitions;
  queryData: QueryData;
  setQueryData: (data: QueryData) => void;
  handleSaveFilter: () => void;
  generateQueryString: (
    conditions: QueryCondition[],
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

  const getInitialCondition = (): QueryCondition => {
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
  const updateCondition = (index: number, updatedCondition: QueryCondition) => {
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
      <div className="flex justify-between items-center pb-4 border-b border-border">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Patient Filtering Criteria</h2>
          <p className="text-sm text-muted-foreground mt-1">Build a query to filter eligible volunteers</p>
        </div>
        <Button
          variant="secondary"
          title={isSaving ? "Saving..." : "Save Filter"}
          onClick={handleSaveFilter}
          disabled={isSaving}
          className="rounded-full px-6"
          endIcon={
            isSaving ? <LoadingOutlined className="animate-spin" /> : undefined
          }
        />
      </div>

      {/* Query Display */}
      <div className="bg-[#F5F8FF] border border-[#E6E6E6] rounded-lg p-[12px] mb-4">
        <div className="text-sm text-foreground">
          {queryData?.query_display ||
            "Your query will appear here as you build it"}
        </div>
      </div>

      {/* Table Headers */}
      <div className="flex items-center mb-2">
        <div className="w-[4.17%]"></div>
        <div className="w-[22.08%] px-1">
          <span className="text-sm font-medium text-foreground">Table</span>
        </div>
        <div className="w-[22.08%] px-1">
          <span className="text-sm font-medium text-foreground">Column</span>
        </div>
        <div className="w-[22.08%] px-1">
          <span className="text-sm font-medium text-foreground">Comparator</span>
        </div>
        <div className="w-[22.08%] px-1">
          <span className="text-sm font-medium text-foreground">Value</span>
        </div>
        <div className="w-[4.17%]"></div>
        <div className="w-[3.33%]"></div>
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
          className="rounded-full px-6"
          startIcon={<PlusOutlined />}
        />
      </div>
    </div>
  );
};

export default QueryBuilder;
