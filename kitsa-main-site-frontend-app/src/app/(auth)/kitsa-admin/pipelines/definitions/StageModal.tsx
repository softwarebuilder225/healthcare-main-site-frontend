import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { Layers, X } from "lucide-react";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import Modal from "@/components/ui/Modal";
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
      info: "bg-primary/5 border-primary/20 text-kitsa-navy",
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
          className="absolute top-3 right-3 text-current hover:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <X className="text-sm" />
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
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      headerIcon={<Layers className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title={loading ? loadingText : submitButtonText}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || (!isDirty && mode === "edit")}
            className="rounded-full px-6"
          />
        </>
      }
    >
      <div className="space-y-6">
        {/* Display message */}
        {renderMessage()}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Stage Information */}
          <div>
            <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
              Stage Information
            </h3>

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
          </div>
        </form>
      </div>
    </Modal>
  );
}
