import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

import Autocomplete from "@/components/ui/Autocomplete";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

import {
  ParameterValue,
  StageReference,
  AutocompleteOption,
  ResourceOption,
  PipelineRun,
} from "@/types/pipelines";
import FargateResourceSelector from "@/components/ui/FargateResourceSelector";

export default function RerunModal({
  isOpen,
  onClose,
  pipelineRun,
  onRerun,
  loading,
  setLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  pipelineRun: PipelineRun;
  onRerun: (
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
      pipelineRun.parameters.map(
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
      pipelineRun.stages.map(
        (stage) =>
          ({
            label: stage.pipeline_stage_key,
            value: stage.pipeline_stage_id?.toString(),
          } as AutocompleteOption)
      )
    );
    if (!!pipelineRun.run_config?.resource_config) {
      setSelectedResource(
        pipelineRun.run_config.resource_config as ResourceOption
      );
    }
  }, [pipelineRun]);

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
      await onRerun(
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Run pipeline ${pipelineRun.pipeline_id}`}
      headerIcon={<RotateCcw className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title={loading ? "Starting..." : "Start now"}
            variant="secondary"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-full px-6"
          />
        </>
      }
    >
      <div className="space-y-4">
          <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-muted-foreground border-b pb-2">
            <div className="col-span-4">Stages</div>
            <div className="col-span-8">
              <Autocomplete
                options={pipelineRun.stages.map(
                  (stage) =>
                    ({
                      label: stage.pipeline_stage_key,
                      value: stage.pipeline_stage_id?.toString(),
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

          <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-muted-foreground border-b pb-2">
            <div className="col-span-4">Stages</div>
            <div className="col-span-8">
              <FargateResourceSelector
                value={selectedResource}
                onChange={setSelectedResource}
              />
            </div>
          </div>

          {/* Header Row */}
          <div className="grid grid-cols-12 gap-4 font-semibold text-sm text-muted-foreground border-b pb-2">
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
                <div className="text-xs text-muted-foreground">{param.param_type}</div>
              </div>

              {/* Stages */}
              <div className="col-span-4 text-muted-foreground">
                {getStageNames(param.stages) || "common"}
              </div>

              {/* Input */}
              <div className="col-span-4">
                {param.param_type === "text" && (
                  <input
                    type="text"
                    value={param.parameter_value}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    disabled={loading}
                    className="border border-border rounded px-3 py-1 w-full"
                  />
                )}
                {param.param_type === "number" && (
                  <input
                    type="number"
                    value={param.parameter_value}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    disabled={loading}
                    className="border border-border rounded px-3 py-1 w-full"
                  />
                )}
                {param.param_type === "select" && (
                  <select
                    value={param.parameter_value}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    disabled={loading}
                    className="border border-border rounded px-3 py-1 w-full"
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
      </div>
    </Modal>
  );
}
