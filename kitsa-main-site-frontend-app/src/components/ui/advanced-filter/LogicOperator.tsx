"use client";

import React from "react";

interface LogicOperatorProps {
  value: string;
  index: number;
  onChange: (index: number, value: string) => void;
}

// Logic operator component (AND/OR)
const LogicOperator: React.FC<LogicOperatorProps> = ({
  value,
  index,
  onChange,
}) => {
  const handleChange = (newValue: string) => {
    if (newValue !== value) {
      onChange(index, newValue);
    }
  };

  return (
    <div className="flex items-center space-x-1">
      <button
        type="button"
        onClick={() => handleChange("AND")}
        className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
          value === "AND"
            ? "bg-blue-50 text-blue-600 border border-blue-200"
            : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
        }`}
        aria-label="AND"
      >
        AND
      </button>
      <button
        type="button"
        onClick={() => handleChange("OR")}
        className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
          value === "OR"
            ? "bg-blue-50 text-blue-600 border border-blue-200"
            : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
        }`}
        aria-label="OR"
      >
        OR
      </button>
    </div>
  );
};

export default LogicOperator;
