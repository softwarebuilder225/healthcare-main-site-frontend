import { ParameterTemplate } from "@/types/pipeline_templates";
import React from "react";

interface PipelineParameterProps {
  parameter: ParameterTemplate;
  value: string;
  onChange: (newValue: string) => void;
  readonly?: boolean;
}

export default function PipelineParameter({
  parameter,
  value,
  onChange,
  readonly = false,
}: PipelineParameterProps) {
  if (parameter.param_type === "select" && parameter.choices) {
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {parameter.name}
        </label>
        <select
          value={value}
          disabled={readonly}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
        >
          {parameter.choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      </div>
    );
  } else {
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {parameter.name}
        </label>
        <input
          type={parameter.param_type === "number" ? "number" : "text"}
          value={value}
          readOnly={readonly}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 block w-full shadow-sm sm:text-sm border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    );
  }
}
