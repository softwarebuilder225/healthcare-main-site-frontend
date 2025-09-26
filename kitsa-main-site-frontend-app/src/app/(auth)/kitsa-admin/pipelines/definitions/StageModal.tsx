import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import PipelineParameter from "@/components/ui/kitsa-admin/pipelines/PipelineParamter";
import {
  PipelineStageDefinition,
  PipelineStageDefinitionForm,
} from "@/types/pipelines";
import {
  ParameterTemplate,
  PipelineStageTemplate,
} from "@/types/pipeline_templates";

// Initialize the countries library
countries.registerLocale(en);

// Add/Edit Organization Modal Component
export default function StageModal({
  isOpen,
  onClose,
  definition,
  onSave,
  mode = "edit",
  existingStages,
  parameterTemplates = [],
}: {
  isOpen: boolean;
  onClose: () => void;
  definition?: PipelineStageDefinition | PipelineStageTemplate | null;
  onSave: (data: PipelineStageDefinitionForm) => void;
  mode?: "add" | "edit";
  existingStages: PipelineStageDefinition[];
  parameterTemplates?: ParameterTemplate[];
}) {
  const [loading, setLoading] = useState(false);
  useState<PipelineStageDefinition | null>(null);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  const [parameters, setParameters] = useState<ParameterTemplate[]>([]);

  useEffect(() => {
    if (parameterTemplates.length === 0) return;

    setParameters(
      parameterTemplates.map((param) => ({
        ...param,
        default: param.default.toString(),
      }))
    );
  }, [parameterTemplates]);

  // Validation schema
  const pipelineStageDefinitionSchema = Yup.object({
    stage_id: Yup.string()
      .required("pipeline_id is required")
      .min(2, "ID must be at least 2 characters")
      .max(100, "ID must not exceed 100 characters")
      .trim()
      .test("unique-stage-id", "Stage ID already exists", (value) => {
        if (mode === "edit" && value === definition?.stage_id) return true;
        return !existingStages.some((stage) => stage.stage_id === value);
      }),
    stage_name: Yup.string()
      .required("stage_name is required")
      .min(2, "Name must be at least 2 characters")
      .max(255, "Name must not exceed 255 characters")
      .trim(),
    // stage_description: Yup.string().optional(),
    display_order: Yup.number().required().min(1),
    stage_run_config: Yup.object().required(),
    parameters: Yup.array(
      Yup.object().shape({
        id: Yup.number().nullable(),
        name: Yup.string().required("Parameter name is required"),
        param_type: Yup.string().required("Parameter type is required"),
        default: Yup.string().required("Default value is required"),
        choices: Yup.array(Yup.string()).notRequired(),
      })
    ).required(),
  });

  type pipelineStageDefinitionFormValues = Yup.InferType<
    typeof pipelineStageDefinitionSchema
  >;

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<pipelineStageDefinitionFormValues>({
    resolver: yupResolver(pipelineStageDefinitionSchema),
    defaultValues: {
      stage_id: "",
      stage_name: "",
      // stage_description: "",
      display_order: 1,
      stage_run_config: {},
    },
  });

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Populate form when organization changes or mode changes
  useEffect(() => {
    if (mode === "edit" && definition) {
      reset({
        stage_id: definition.stage_id || "",
        stage_name: definition.stage_name || "",
        // stage_description: definition?.stage_description,
        stage_run_config: definition.stage_run_config || {},
        display_order: 1,
      });
    } else {
      // Reset form for add mode
      reset({
        stage_id: "",
        stage_name: "",
        // stage_description: "",
        stage_run_config: {},
        display_order: 1,
      });
    }

    // Clear messages when modal opens/closes or mode changes
    clearMessage();
    clearErrors();
  }, [definition, mode, reset, clearErrors]);

  const onSubmit = async (data: pipelineStageDefinitionFormValues) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData = {
        stage_id: data.stage_id,
        stage_name: data.stage_name,
        // stage_description: data.stage_description,
        stage_run_config: data.stage_run_config,
        display_order: data.display_order,
        parameters: data.parameters,
      };

      onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      if (mode === "add") {
        reset({
          stage_id: "",
          stage_name: "",
          // stage_description: "",
          display_order: 1,
          stage_run_config: {},
        });
      }
      clearErrors();
      onClose();
    } catch (error) {
      console.error(
        `Error ${mode === "add" ? "creating" : "saving"} stage definition:`,
        error
      );

      let errorMessage = `Failed to ${
        mode === "add" ? "create" : "update"
      } stage definition. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your stage definition information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "An stage definition with this name already exists.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form when closing
    if (mode === "add") {
      reset({
        stage_id: "",
        stage_name: "",
        // stage_description: "",
        display_order: 1,
        stage_run_config: {},
      });
    }
    clearErrors();
    clearMessage();
    onClose();
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "", // Add empty string case
    };

    return (
      <div
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}
      >
        <div className="pr-8">{message}</div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  const modalTitle =
    mode === "add" ? "Add Stage Definition" : "Edit Stage Definition";
  const submitButtonText =
    mode === "add" ? "Add New Stage Definition" : "Save Changes";
  const loadingText = mode === "add" ? "Creating..." : "Saving...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{modalTitle}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Display message */}
          {renderMessage()}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Stage Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Stage Information
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Stage ID"
                    fullWidth
                    required
                    readOnly={mode === "edit"}
                    error={!!errors.stage_id}
                    helperText={errors.stage_id?.message}
                    placeholder="Enter organization stage_id"
                    disabled={loading}
                    {...register("stage_id")}
                    onChange={(e) => {
                      clearMessage();
                      register("stage_id").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-2">
                  <TextField
                    label="Stage Name"
                    fullWidth
                    required
                    error={!!errors.stage_name}
                    helperText={errors.stage_name?.message}
                    placeholder="Enter organization stage_name"
                    disabled={loading}
                    {...register("stage_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("stage_name").onChange(e);
                    }}
                  />
                </div>

                {parameters.length > 0 && (
                  <>
                    {parameters.map((param, index) => (
                      <div className="col-span-2" key={index}>
                        <PipelineParameter
                          parameter={param}
                          value={param.default}
                          onChange={(newValue) => {
                            const updatedParameters = parameters.map(
                              (param, idx) =>
                                idx === index
                                  ? { ...param, default: newValue.toString() }
                                  : param
                            );
                            setParameters(updatedParameters);
                            setValue("parameters", updatedParameters, {
                              shouldDirty: true,
                            });
                          }}
                        />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title={loading ? loadingText : submitButtonText}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || (!isDirty && mode === "edit")}
          />
        </div>
      </div>
    </div>
  );
}
