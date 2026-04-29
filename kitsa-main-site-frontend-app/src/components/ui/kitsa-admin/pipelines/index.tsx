import React, { useState } from "react";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { Parameter, ParameterForm, StageReference } from "@/types/pipelines";
import { ParameterFormModal } from "./ParameterForm";

interface ParameterConfiguratorProps {
  parameters: Parameter[];
  stageOptions: StageReference[];
  onChange: (parameters: Parameter[]) => void;
  disabled?: boolean;
}

export function ParameterConfigurator({
  parameters = [],
  stageOptions = [],
  onChange = (parameters: Parameter[]) => {},
  disabled = false,
}: ParameterConfiguratorProps) {
  // const [parameters, setParameters] = useState<Parameter[]>(value);
  const [showParameterForm, setShowParameterForm] = useState(false);
  const [editingParameter, setEditingParameter] = useState<Parameter | null>(
    null
  );
  const [editingIndex, setEditingIndex] = useState<number>(-1);

  const handleParametersChange = (newParameters: Parameter[]) => {
    onChange(newParameters);
  };

  const onParameterSubmit = (data: Parameter) => {
    console.log("Form submitted with data:", data);

    try {
      if (editingParameter && editingIndex >= 0) {
        handleParametersChange(
          parameters.map((item, idx) => (idx === editingIndex ? data : item))
        );
      } else {
        handleParametersChange([...parameters, data]);
      }
    } catch (error) {
      console.error("Error saving parameter:", error);
    }
  };

  const handleAddParameter = () => {
    setEditingParameter({
      id: undefined,
      name: "",
      param_type: "text",
      default: "",
      choices: [],
      stages: [],
    });
    setEditingIndex(-1);
    setShowParameterForm(true);
  };

  const handleEditParameter = (parameter: Parameter, index: number) => {
    setEditingParameter(parameter);
    setEditingIndex(index);
    setShowParameterForm(true);
  };

  const handleRemoveParameter = (index: number) => {
    const newParameters = parameters.filter((_, i) => i !== index);
    handleParametersChange(newParameters);
  };

  const renderStagesColumn = (stages: StageReference[]) => {
    return (
      <div className="flex flex-wrap gap-1">
        {stageOptions
          .filter((stage) => stages.map((item) => item.id)?.includes(stage.id))
          .map((stage, stageIdx) => (
            <span
              key={stageIdx}
              className="inline-flex items-center px-2 py-1 rounded text-xs bg-muted text-foreground"
            >
              {stage.stage_id}
            </span>
          ))}
      </div>
    );
  };

  const renderParametersTable = () => {
    if (parameters.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          No parameters configured. Click "Add Parameter" to get started.
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-border">
          <thead className="bg-background">
            <tr>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Name
              </th>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Stages
              </th>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Type
              </th>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Default
              </th>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Choices
              </th>
              <th className="border border-border px-4 py-2 text-left font-medium text-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((parameter, index) => (
              <tr
                key={`${parameter.name}-${index}`}
                className="hover:bg-background"
              >
                <td className="border border-border px-4 py-2 font-mono text-sm">
                  {parameter.name}
                </td>
                <td className="border border-border px-4 py-2 font-mono text-sm">
                  {parameter.stages && parameter.stages.length > 0 ? (
                    renderStagesColumn(parameter.stages)
                  ) : (
                    <span className="text-muted-foreground text-sm">common</span>
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-kitsa-navy">
                    {parameter.param_type}
                  </span>
                </td>
                <td className="border border-border px-4 py-2 font-mono text-sm">
                  {String(parameter.default)}
                </td>
                <td className="border border-border px-4 py-2">
                  {parameter.choices && parameter.choices.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {parameter.choices.map((choice, choiceIndex) => (
                        <span
                          key={choiceIndex}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-muted text-foreground"
                        >
                          {choice}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-sm">—</span>
                  )}
                </td>
                <td className="border border-border px-4 py-2">
                  <ActionCell
                    buttons={[
                      {
                        icon: <EditOutlined className="text-primary" />,
                        onClick: () => handleEditParameter(parameter, index),
                        ariaLabel: "edit-parameter",
                        disabled,
                      },
                      {
                        icon: <DeleteOutlined className="text-red-500" />,
                        onClick: () => handleRemoveParameter(index),
                        ariaLabel: "delete-parameter",
                        disabled,
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-md font-medium text-foreground">Parameters</h4>
        <Button
          startIcon={<PlusOutlined />}
          title="Add Parameter"
          variant="primary"
          size="small"
          onClick={handleAddParameter}
          disabled={disabled}
        />
      </div>

      {renderParametersTable()}
      {editingParameter && (
        <ParameterFormModal
          isOpen={showParameterForm}
          onClose={() => setShowParameterForm(false)}
          isEditing={editingIndex >= 0}
          onSave={onParameterSubmit}
          stageOptions={stageOptions}
          defaultValues={
            {
              ...editingParameter,
              stages: editingParameter.stages.map(({ id }) => id),
              choices: editingParameter.choices?.join(","),
            } as ParameterForm
          }
        />
      )}
    </div>
  );
}
