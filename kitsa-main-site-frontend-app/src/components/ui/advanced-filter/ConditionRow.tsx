"use client";
import React, { useState, useEffect, useMemo } from "react";
import Select from "@/components/ui/Select";
import TextField from "@/components/ui/TextField";
import TagInput from "@/components/ui/TagInput";
import { DeleteOutlined } from "@ant-design/icons";
import { ActionMeta } from "react-select";
import {
  QUERY_CONDITION_COMPARATOR,
  QueryCondition,
} from "@/types/volunteer-query";

// Define comparators by data type
const comparatorsByType = {
  string: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: "LIKE", display: "LIKE" },
    { value: "IN", display: "IN" },
    { value: "NOT IN", display: "NOT IN" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  text: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: "LIKE", display: "LIKE" },
    { value: "IN", display: "IN" },
    { value: "NOT IN", display: "NOT IN" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  number: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: ">", display: ">" },
    { value: "<", display: "<" },
    { value: ">=", display: ">=" },
    { value: "<=", display: "<=" },
    { value: "IN", display: "IN" },
    { value: "NOT IN", display: "NOT IN" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  integer: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: ">", display: ">" },
    { value: "<", display: "<" },
    { value: ">=", display: ">=" },
    { value: "<=", display: "<=" },
    { value: "IN", display: "IN" },
    { value: "NOT IN", display: "NOT IN" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  date: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: ">", display: ">" },
    { value: "<", display: "<" },
    { value: ">=", display: ">=" },
    { value: "<=", display: "<=" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  datetime: [
    { value: "=", display: "=" },
    { value: "!=", display: "!=" },
    { value: ">", display: ">" },
    { value: "<", display: "<" },
    { value: ">=", display: ">=" },
    { value: "<=", display: "<=" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  boolean: [
    { value: "=", display: "=" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
  jsonb: [
    { value: "?", display: "Contains key (?)" },
    { value: "?|", display: "Contains any key (?|)" },
    { value: "?&", display: "Contains all keys (?&)" },
    { value: "@>", display: "Contains (@>)" },
    { value: "<@", display: "Contained in (<@)" },
    { value: "IS NULL", display: "IS NULL" },
    { value: "IS NOT NULL", display: "IS NOT NULL" },
  ],
};

interface TableDefinition {
  display: string;
  columns: {
    [key: string]: {
      type: string;
      display: string;
    };
  };
}

interface SelectOption {
  label: string;
  value: string;
}

interface ConditionRowProps {
  tableDefinitions: {
    [key: string]: TableDefinition;
  };
  rowData: QueryCondition;
  onUpdate: (data: QueryCondition) => void;
  onDelete: (index: number) => void;
  canDelete?: boolean;
  index: number;
  leftBrackets: number[];
  rightBrackets: number[];
  toggleLeftBracket: (index: number) => void;
  toggleRightBracket: (index: number) => void;
}

const ConditionRow: React.FC<ConditionRowProps> = ({
  tableDefinitions,
  rowData,
  onUpdate,
  onDelete,
  canDelete = true,
  index,
  leftBrackets,
  rightBrackets,
  toggleLeftBracket,
  toggleRightBracket,
}) => {
  const {
    table,
    column,
    columnType,
    comparator,
    value: conditionValue,
  } = rowData;

  // Memoize options to prevent recreation on every render
  const tableOptions: SelectOption[] = useMemo(
    () =>
      Object.entries(tableDefinitions).map(([key, { display }]) => ({
        label: display,
        value: key,
      })),
    [tableDefinitions]
  );

  // Get column options for selected table
  const columnOptions: SelectOption[] = useMemo(
    () =>
      table
        ? Object.entries(tableDefinitions[table].columns).map(
            ([key, { display }]) => ({
              label: display,
              value: key,
            })
          )
        : [],
    [table, tableDefinitions]
  );

  // Get comparator options based on column type
  const comparatorOptions: SelectOption[] = useMemo(
    () =>
      columnType
        ? comparatorsByType[columnType as keyof typeof comparatorsByType]?.map(
            ({ value, display }) => ({
              label: display,
              value,
            })
          ) || []
        : [],
    [columnType]
  );

  // Compute selected values directly using useMemo
  const selectedTable = useMemo(
    () => tableOptions.find(({ value }) => value === table) || null,
    [tableOptions, table]
  );
  const selectedColumn = useMemo(
    () => columnOptions.find(({ value }) => value === column) || null,
    [columnOptions, column]
  );
  const selectedComparator = useMemo(
    () => comparatorOptions.find(({ value }) => value === comparator) || null,
    [comparatorOptions, comparator]
  );

  const handleTableChange = (newValue: any, actionMeta: ActionMeta<any>) => {
    const option = newValue as SelectOption;
    if (option) {
      onUpdate({
        ...rowData,
        table: option.value,
        column: "",
        comparator: "=",
        columnType: "",
      });
    }
  };

  const handleColumnChange = (newValue: any, actionMeta: ActionMeta<any>) => {
    const option = newValue as SelectOption;
    if (option) {
      const columnType =
        option.value && tableDefinitions[table]?.columns[option.value]?.type;

      onUpdate({
        ...rowData,
        column: option.value,
        columnType: columnType || "",
      });
    }
  };

  const handleComparatorChange = (
    newValue: any,
    actionMeta: ActionMeta<any>
  ) => {
    const option = newValue as SelectOption;
    if (option) {
      onUpdate({
        ...rowData,
        comparator: option.value as QUERY_CONDITION_COMPARATOR,
        value: ["IN", "NOT IN"].includes(option.value) ? [] : "",
      });
    }
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({
      ...rowData,
      value: e.target.value,
    });
  };

  // Determine input type based on column type
  const getInputType = () => {
    if (!columnType) return "text";

    switch (columnType) {
      case "date":
        return "date";
      case "datetime":
        return "datetime-local";
      case "number":
        return "number";
      case "boolean":
        return "select"; // Use select for boolean
      default:
        return "text";
    }
  };

  const renderValueElement = () => {
    if (columnType === "boolean") {
      return (
        <Select
          options={[
            { label: "True", value: "true" },
            { label: "False", value: "false" },
          ]}
          onChange={(option: any) =>
            onUpdate({
              ...rowData,
              value: (option as SelectOption)?.value || "",
            })
          }
          value={{
            label: conditionValue === "true" ? "True" : "False",
            value: conditionValue === "true" ? "true" : "false",
          }}
          menuPosition="fixed"
          menuShouldScrollIntoView={true}
          styles={{
            control: (provided) => ({
              ...provided,
              minHeight: "41.13px",
              borderRadius: "8px",
            }),
            singleValue: (provided) => ({
              ...provided,
              color: "#212121",
              fontWeight: 500,
            }),
          }}
        />
      );
    } else if (["IN", "NOT IN"].includes(comparator)) {
      return (
        <TagInput
          tags={Array.isArray(conditionValue) ? conditionValue : []}
          updateTags={(newValue) => {
            onUpdate({ ...rowData, value: newValue });
          }}
        />
      );
    } else if (["IS NULL", "IS NOT NULL"].includes(comparator)) {
      return <></>;
    } else {
      return (
        <TextField
          type={getInputType()}
          placeholder={
            columnType === "jsonb"
              ? '{"key": "value"} or ["value1", "value2"]'
              : "Enter value..."
          }
          value={typeof conditionValue === "string" ? conditionValue : ""}
          onChange={handleValueChange}
          variant="outlined"
          className="w-full min-h-[41.13px]"
        />
      );
    }
  };

  const selectStyles = {
    control: (provided: any) => ({
      ...provided,
      minHeight: "41.13px",
      borderRadius: "8px",
    }),
    indicatorSeparator: () => ({ display: "none" }),
    dropdownIndicator: (provided: any) => ({
      ...provided,
      color: "#212121",
    }),
    singleValue: (provided: any) => ({
      ...provided,
      color: "#212121",
      fontWeight: 500,
    }),
  };

  return (
    <div className="flex items-start mb-1">
      {/* Left Bracket - xs={0.5} = 4.17% */}
      <div className="w-[4.17%] flex justify-center">
        <button
          type="button"
          onClick={() => toggleLeftBracket(index)}
          className={`h-[41.13px] w-[41.13px] rounded-lg border font-bold flex justify-center items-center cursor-pointer transition-colors ${
            leftBrackets.includes(index)
              ? "border-blue-500 bg-blue-50 text-blue-500"
              : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"
          }`}
        >
          (
        </button>
      </div>

      {/* Table Select - xs={2.65} = 22.08% */}
      <div className="w-[22.08%] px-1">
        <Select
          options={tableOptions}
          onChange={handleTableChange}
          value={selectedTable}
          styles={selectStyles}
        />
      </div>

      {/* Column Select - xs={2.65} = 22.08% */}
      <div className="w-[22.08%] px-1">
        <Select
          options={columnOptions}
          onChange={handleColumnChange}
          value={selectedColumn}
          styles={selectStyles}
        />
      </div>

      {/* Comparator Select - xs={2.65} = 22.08% */}
      <div className="w-[22.08%] px-1">
        <Select
          options={comparatorOptions}
          onChange={handleComparatorChange}
          value={selectedComparator}
          styles={selectStyles}
        />
      </div>

      {/* Value Input - xs={2.65} = 22.08% */}
      <div className="w-[22.08%] px-1">{renderValueElement()}</div>

      {/* Right Bracket - xs={0.5} = 4.17% */}
      <div className="w-[4.17%] flex justify-center">
        <button
          type="button"
          onClick={() => toggleRightBracket(index)}
          className={`h-[41.13px] w-[41.13px] rounded-lg border font-bold flex justify-center items-center cursor-pointer transition-colors ${
            rightBrackets.includes(index)
              ? "border-blue-500 bg-blue-50 text-blue-500"
              : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"
          }`}
        >
          )
        </button>
      </div>

      {/* Delete Button - xs={0.4} = 3.33% */}
      {canDelete && (
        <div className="w-[3.33%] flex justify-center">
          <button
            type="button"
            onClick={() => onDelete(index)}
            aria-label="Remove Condition"
            className="h-[41.13px] w-[41.13px] rounded-lg border border-gray-200 bg-white hover:bg-gray-50 flex justify-center items-center transition-colors"
          >
            <DeleteOutlined className="w-4 h-4 text-gray-500 hover:text-red-500" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ConditionRow;
