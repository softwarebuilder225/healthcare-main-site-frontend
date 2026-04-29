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
            ? "bg-primary/5 text-primary border border-primary/20"
            : "bg-card text-foreground border border-border hover:bg-background"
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
            ? "bg-primary/5 text-primary border border-primary/20"
            : "bg-card text-foreground border border-border hover:bg-background"
        }`}
        aria-label="OR"
      >
        OR
      </button>
    </div>
  );
};

export default LogicOperator;
