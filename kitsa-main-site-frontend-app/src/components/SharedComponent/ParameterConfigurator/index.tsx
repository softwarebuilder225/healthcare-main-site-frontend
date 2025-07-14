import React, { useState } from "react";
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import Autocomplete from "@/components/ui/Autocomplete";
import { Parameter, ParameterForm, StageReference } from "@/types/pipelines";

// Validation schema for parameter form
const parameterSchema = Yup.object({
  id: Yup.number().nullable(),
  name: Yup.string()
    .required("Parameter name is required")
    .min(1, "Name must be at least 1 character")
    .max(100, "Name must not exceed 100 characters")
    .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/, "Name must be a valid identifier")
    .trim(),
  param_type: Yup.string()
    .oneOf(["text", "number", "select"], "Invalid parameter param_type")
    .required("Parameter param_type is required"),
  default: Yup.mixed()
    .required("Default value is required")
    .test(
      "type-validation",
      "Invalid default value for selected type",
      function (value) {
        const { param_type } = this.parent;
        if (param_type === "number") {
          return !isNaN(Number(value)) && value !== "";
        }
        return typeof value === "string" && value.trim() !== "";
      }
    ),
  choices: Yup.string().when("param_type", {
    is: "select",
    then: (schema) =>
      schema
        .required("Choices are required for select param_type")
        .test("valid-choices", "Must have at least one choice", (value) => {
          if (!value) return false;
          const choices = value
            .split(",")
            .map((c) => c.trim())
            .filter((c) => c);
          return choices.length > 0;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
  stages: Yup.array().of(Yup.number()).optional(),
});

interface ParameterConfiguratorProps {
  value?: Parameter[];
  stageOptions: StageReference[];
  onChange?: (parameters: Parameter[]) => void;
  disabled?: boolean;
}

// Define the option type for Autocomplete
interface AutocompleteOption {
  label: string;
  value: string;
}

export function ParameterConfigurator({
  value = [],
  stageOptions = [],
  onChange,
  disabled = false,
}: ParameterConfiguratorProps) {
  const [parameters, setParameters] = useState<Parameter[]>(value);
  const [showParameterForm, setShowParameterForm] = useState(false);
  const [editingParameter, setEditingParameter] = useState<Parameter | null>(
    null
  );
  const [editingIndex, setEditingIndex] = useState<number>(-1);
  const [selectedStages, setSelectedStages] = useState<AutocompleteOption[]>(
    []
  );

  // Form for adding/editing parameters
  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors },
    clearErrors,
  } = useForm<ParameterForm>({
    resolver: yupResolver(parameterSchema),
    defaultValues: {
      id: null,
      name: "",
      param_type: "text",
      default: "",
      choices: "",
      stages: [],
    },
  });

  const watchedType = watch("param_type");

  React.useEffect(() => {
    setParameters(value);
  }, [value]);

  const handleParametersChange = (newParameters: Parameter[]) => {
    setParameters(newParameters);
    onChange?.(newParameters);
  };

  const onParameterSubmit = (data: ParameterForm) => {
    console.log("Form submitted with data:", data);
    console.log("Selected stages:", selectedStages);

    try {
      const parameter: Parameter = {
        id: data.id || undefined,
        name: data.name.trim(),
        param_type: data.param_type,
        default: String(data.default).trim(),
        ...(data.param_type === "select" &&
          data.choices && {
            choices: data.choices
              .split(",")
              .map((c) => c.trim())
              .filter((c) => c),
          }),
        stages: selectedStages.map((stage) => parseInt(stage.value, 10)),
      };

      let newParameters: Parameter[];

      if (editingParameter && editingIndex >= 0) {
        // Edit existing parameter
        newParameters = [...parameters];
        newParameters[editingIndex] = parameter;
      } else {
        // Add new parameter
        // Check if parameter name already exists
        if (parameters.some((p) => p.name === parameter.name)) {
          alert("A parameter with this name already exists");
          return;
        }
        newParameters = [...parameters, parameter];
      }

      console.log("New parameters:", newParameters);
      handleParametersChange(newParameters);
      handleCloseParameterForm();
    } catch (error) {
      console.error("Error saving parameter:", error);
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleAddParameter = () => {
    setEditingParameter(null);
    setEditingIndex(-1);
    setSelectedStages([]);
    reset({
      id: null,
      name: "",
      param_type: "text",
      default: "",
      choices: "",
      stages: [],
    });
    clearErrors();
    setShowParameterForm(true);
  };

  const handleEditParameter = (parameter: Parameter, index: number) => {
    setEditingParameter(parameter);
    setEditingIndex(index);

    // Set selected stages for the autocomplete
    const parameterStages = parameter.stages || [];
    const selectedStageOptions = stageOptions
      .filter((stage) => parameterStages.includes(stage.id))
      .map((stage) => ({
        label: stage.stage_id,
        value: stage.id.toString(),
      }));

    setSelectedStages(selectedStageOptions);

    reset({
      id: parameter.id,
      name: parameter.name,
      param_type: parameter.param_type,
      default: String(parameter.default),
      choices: parameter.choices?.join(", ") || "",
      stages: parameter.stages || [],
    });
    setShowParameterForm(true);
  };

  const handleRemoveParameter = (index: number) => {
    const newParameters = parameters.filter((_, i) => i !== index);
    handleParametersChange(newParameters);
  };

  const handleCloseParameterForm = () => {
    setShowParameterForm(false);
    setEditingParameter(null);
    setEditingIndex(-1);
    setSelectedStages([]);
    reset({
      id: null,
      name: "",
      param_type: "text",
      default: "",
      choices: "",
      stages: [],
    });
    clearErrors();
  };

  const handleStageChange = (stages: AutocompleteOption[]) => {
    setSelectedStages(stages);
  };

  const renderParameterForm = () => {
    if (!showParameterForm) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold">
              {editingParameter ? "Edit Parameter" : "Add Parameter"}
            </h3>
            <button
              onClick={handleCloseParameterForm}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <CloseOutlined className="text-lg" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-4">
            <form
              onSubmit={handleSubmit(onParameterSubmit, onFormError)}
              className="space-y-4"
            >
              <TextField
                label="Parameter Name"
                fullWidth
                required
                error={!!errors.name}
                helperText={errors.name?.message}
                placeholder="e.g., batch_size, learning_rate"
                {...register("name")}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stages
                </label>
                <Autocomplete
                  options={stageOptions.map((stage: StageReference) => ({
                    label: stage.stage_id,
                    value: stage.id.toString(),
                  }))}
                  isMulti
                  value={selectedStages}
                  onChange={handleStageChange}
                  placeholder="Choose stages..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parameter Type <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("param_type")}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.param_type ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="select">Select</option>
                </select>
                {errors.param_type && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.param_type.message}
                  </p>
                )}
              </div>

              <TextField
                label="Default Value"
                fullWidth
                required
                type={watchedType === "number" ? "number" : "text"}
                error={!!errors.default}
                helperText={errors.default?.message}
                placeholder={
                  watchedType === "number"
                    ? "e.g., 32, 0.001"
                    : watchedType === "select"
                    ? "Must be one of the choices below"
                    : "e.g., default_value"
                }
                {...register("default")}
              />

              {watchedType === "select" && (
                <TextField
                  label="Choices (comma-separated)"
                  fullWidth
                  required
                  error={!!errors.choices}
                  helperText={
                    errors.choices?.message ||
                    "Enter choices separated by commas"
                  }
                  placeholder="e.g., option1, option2, option3"
                  {...register("choices")}
                />
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  title="Cancel"
                  variant="tertiary"
                  onClick={handleCloseParameterForm}
                />
                <Button
                  title={
                    editingParameter ? "Update Parameter" : "Add Parameter"
                  }
                  variant="primary"
                  type="submit"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const renderParametersTable = () => {
    if (parameters.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No parameters configured. Click "Add Parameter" to get started.
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Name
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Stages
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Type
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Default
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Choices
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((parameter, index) => (
              <tr
                key={`${parameter.name}-${index}`}
                className="hover:bg-gray-50"
              >
                <td className="border border-gray-300 px-4 py-2 font-mono text-sm">
                  {parameter.name}
                </td>
                <td className="border border-gray-300 px-4 py-2 font-mono text-sm">
                  {parameter.stages && parameter.stages.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {stageOptions
                        .filter((stage) => parameter.stages?.includes(stage.id))
                        .map((stage, stageIdx) => (
                          <span
                            key={stageIdx}
                            className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
                          >
                            {stage.stage_id}
                          </span>
                        ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {parameter.param_type}
                  </span>
                </td>
                <td className="border border-gray-300 px-4 py-2 font-mono text-sm">
                  {String(parameter.default)}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {parameter.choices && parameter.choices.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {parameter.choices.map((choice, choiceIndex) => (
                        <span
                          key={choiceIndex}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
                        >
                          {choice}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  <ActionCell
                    buttons={[
                      {
                        icon: <EditOutlined className="text-blue-500" />,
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
        <h4 className="text-md font-medium text-gray-700">Parameters</h4>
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
      {renderParameterForm()}
    </div>
  );
}
