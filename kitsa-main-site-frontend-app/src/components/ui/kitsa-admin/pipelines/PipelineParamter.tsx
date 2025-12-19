import { ParameterTemplate } from "@/types/pipeline_templates";
import { AdminOrganization } from "@/types/user";
import React, { useEffect, useState } from "react";
import Autocomplete from "../../Autocomplete";
import { AutocompleteOption } from "@/types/pipelines";

interface PipelineParameterProps {
  parameter: ParameterTemplate;
  value: string;
  onChange: (newValue: string) => void;
  readonly?: boolean;
  organizations?: AdminOrganization[];
}

export default function PipelineParameter({
  parameter,
  value,
  onChange,
  readonly = false,
  organizations = [],
}: PipelineParameterProps) {
  const [selectedOrganization, setSelectedORganization] =
    useState<AutocompleteOption | null>(() => {
      if (parameter.param_type !== "organization") return null;

      const found = organizations.find(
        (item) => item.org_id.toString() === value
      );

      if (found) {
        return { label: found.name, value: found.org_id.toString() };
      } else {
        return null;
      }
    });

  useEffect(() => {
    if (!selectedOrganization) return;

    onChange(selectedOrganization.value);
  }, [selectedOrganization]);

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
  } else if (parameter.param_type === "organization") {
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {parameter.name}
        </label>
        <Autocomplete
          isDisabled={readonly}
          options={organizations.map((org) => ({
            label: org.name,
            value: org.org_id,
          }))}
          value={selectedOrganization}
          onChange={setSelectedORganization}
        />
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
