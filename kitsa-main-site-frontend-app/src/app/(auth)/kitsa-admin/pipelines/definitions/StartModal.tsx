import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import Autocomplete from "@/components/ui/Autocomplete";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";

import {
  ParameterValue,
  PipelineDefinition,
  StageReference,
  AutocompleteOption,
  ResourceOption,
} from "@/types/pipelines";
import FargateResourceSelector from "@/components/ui/FargateResourceSelector";

export default function StartModal({
  isOpen,
  onClose,
  definition,
  onStart,
  loading,
  setLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  definition: PipelineDefinition;
  onStart: (
    stages: StageReference[],
    parameters: ParameterValue[],
    resource_config: ResourceOption
  ) => void;
  loading: boolean;
  setLoading: (val: boolean) => void;
}) {
  const [parameters, setParameters] = useState<ParameterValue[]>([]);
  const [selectedStages, setSelectedStages] = useState<AutocompleteOption[]>(
    []
  );
  const [selectedResource, setSelectedResource] = useState<ResourceOption>({
    cpu: 1024,
    memory: 2048,
  });

  useEffect(() => {
    setParameters(
      definition.parameters.map(
        (param) =>
          ({
            parameter_id: param.id,
            parameter_name: param.name,
            param_type: param.param_type,
            parameter_value: param.default,
            choices: param.choices,
            stages: param.stages,
          } as ParameterValue)
      )
    );
    setSelectedStages(
      definition.stages.map(
        (stage) =>
          ({
            label: stage.stage_id,
            value: stage.id?.toString(),
          } as AutocompleteOption)
      )
    );
    setSelectedResource(
      definition.latest_successful_run_resource_config ||
        definition.resource_config
    );
  }, [definition]);

  const handleInputChange = (index: number, value: string) => {
    setParameters((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, parameter_value: value } : item
      )
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onStart(
        selectedStages.map(
          ({ label, value }) =>
            ({ id: parseInt(value), stage_id: label } as StageReference)
        ),
        parameters,
        selectedResource
      );
      onClose();
    } catch (error) {
      console.error("Error saving parameter values", error);
    } finally {
      setLoading(false);
    }
  };

  const getStageNames = (stages: StageReference[]) =>
    stages.map((stage) => stage.stage_id).join(", ");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{`Run pipeline ${definition.pipeline_id}`}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Main Content */}
        <MainCard className="p-6 space-y-4 max-h-[70vh] overflow-y-auto" border>
          <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-gray-600 border-b pb-2">
            <div className="col-span-4">Stages</div>
            <div className="col-span-8">
              <Autocomplete
                options={definition.stages.map(
                  (stage) =>
                    ({
                      label: stage.stage_id,
                      value: stage.id?.toString(),
                    } as AutocompleteOption)
                )}
                isMulti
                value={selectedStages}
                onChange={setSelectedStages}
                placeholder="Choose stages..."
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                menuPosition="fixed"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-gray-600 border-b pb-2">
            <div className="col-span-4">Stages</div>
            <div className="col-span-8">
              <FargateResourceSelector
                value={selectedResource}
                onChange={setSelectedResource}
                helperText={
                  definition.latest_successful_run_resource_config
                    ? `Latest successful resource configuration: ${definition.latest_successful_run_resource_config.cpu} cpu & ${definition.latest_successful_run_resource_config.memory} memory`
                    : undefined
                }
              />
            </div>
          </div>

          {parameters.length > 0 && (
            <>
              {/* Header Row */}
              <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-gray-600 border-b pb-2">
                <div className="col-span-4">Parameter</div>
                <div className="col-span-4">Used In Stages</div>
                <div className="col-span-4">Value</div>
              </div>

              {/* Parameter Rows */}
              {parameters.map((param, index) => (
                <div
                  key={param.parameter_id ?? index}
                  className="grid grid-cols-12 gap-4 items-center text-sm"
                >
                  {/* Name + Type */}
                  <div className="col-span-4">
                    <div className="font-medium">{param.parameter_name}</div>
                    <div className="text-xs text-gray-500">
                      {param.param_type}
                    </div>
                  </div>

                  {/* Stages */}
                  <div className="col-span-4 text-gray-500">
                    {getStageNames(param.stages) || "common"}
                  </div>

                  {/* Input */}
                  <div className="col-span-4">
                    {param.param_type === "text" && (
                      <input
                        type="text"
                        value={param.parameter_value}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        readOnly
                        disabled={loading}
                        className="border border-gray-300 rounded px-3 py-1 w-full"
                      />
                    )}
                    {param.param_type === "number" && (
                      <input
                        type="number"
                        value={param.parameter_value}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        readOnly
                        disabled={loading}
                        className="border border-gray-300 rounded px-3 py-1 w-full"
                      />
                    )}
                    {param.param_type === "organization" && (
                      <input
                        type="number"
                        value={param.parameter_value}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        readOnly
                        disabled={loading}
                        className="border border-gray-300 rounded px-3 py-1 w-full"
                      />
                    )}
                    {param.param_type === "select" && (
                      <select
                        value={param.parameter_value}
                        onChange={(e) =>
                          handleInputChange(index, e.target.value)
                        }
                        disabled={true}
                        className="border border-gray-300 rounded px-3 py-1 w-full"
                      >
                        {param.choices?.map((choice, idx) => (
                          <option key={idx} value={choice}>
                            {choice}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </MainCard>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={loading ? "Starting..." : "Start now"}
            variant="secondary"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
