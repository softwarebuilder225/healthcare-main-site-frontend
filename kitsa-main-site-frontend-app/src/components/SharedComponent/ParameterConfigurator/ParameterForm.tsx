import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, SubmitHandler, SubmitErrorHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Autocomplete from "@/components/ui/Autocomplete";
import { Parameter, ParameterForm, StageReference } from "@/types/pipelines";

// Validation schema for parameter form
const parameterSchema = Yup.object({
  id: Yup.number().nullable().optional(),
  name: Yup.string()
    .required("Parameter name is required")
    .min(1, "Name must be at least 1 character")
    .max(100, "Name must not exceed 100 characters")
    .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/, "Name must be a valid identifier")
    .trim(),
  param_type: Yup.string()
    .oneOf(["text", "number", "select"], "Invalid parameter param_type")
    .required("Parameter param_type is required")
    .default("text"),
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
  choices: Yup.string()
    .default("")
    .when("param_type", {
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
  stages: Yup.array()
    .of(Yup.number().required("Each stage must be a number"))
    .required("Stages are required")
    .default([]),
});

interface ParameterFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  onClose: () => void;
  onSave: (data: Parameter) => void;
  stageOptions: StageReference[];
  defaultValues: ParameterForm;
}

interface AutocompleteOption {
  label: string;
  value: string;
}

export const ParameterFormModal = ({
  isOpen = false,
  onClose = () => {},
  isEditing = false,
  onSave = (data: Parameter) => {},
  stageOptions = [],
  defaultValues,
}: ParameterFormModalProps) => {
  if (!isOpen) return null;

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
    defaultValues: defaultValues,
  });

  const watchedType = watch("param_type");

  const onFormError: SubmitErrorHandler<ParameterForm> = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const onParameterSubmit: SubmitHandler<ParameterForm> = (
    data: ParameterForm
  ) => {
    console.log("Form submitted with data:", data);
    console.log("Selected stages:", selectedStages);

    try {
      const parameter: Parameter = {
        id: data.id,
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
        stages: selectedStages.map(
          (stage) =>
            ({
              id: parseInt(stage.value, 10),
              stage_id: stage.label,
            } as StageReference)
        ),
      };

      onSave(parameter);
      clearErrors();
      onClose();
      reset({
        id: null,
        name: "",
        param_type: "text",
        default: "",
        choices: "",
        stages: [],
      });
    } catch (error) {
      console.error("Error saving parameter:", error);
    }
  };

  useEffect(() => {
    setSelectedStages(
      stageOptions
        .filter(({ id }) => defaultValues.stages.includes(id))
        .map(
          ({ id, stage_id }) =>
            ({ label: stage_id, value: id.toString() } as AutocompleteOption)
        )
    );
  }, [stageOptions, defaultValues]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">
            {isEditing ? "Edit Parameter" : "Add Parameter"}
          </h3>
          <button
            onClick={onClose}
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
            {/* Hidden PK ID field (optional) */}
            <input type="hidden" {...register("id")} />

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
                onChange={setSelectedStages}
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
                  errors.choices?.message || "Enter choices separated by commas"
                }
                placeholder="e.g., option1, option2, option3"
                {...register("choices")}
              />
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button title="Cancel" variant="tertiary" onClick={onClose} />
              <Button
                title={isEditing ? "Update Parameter" : "Add Parameter"}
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
