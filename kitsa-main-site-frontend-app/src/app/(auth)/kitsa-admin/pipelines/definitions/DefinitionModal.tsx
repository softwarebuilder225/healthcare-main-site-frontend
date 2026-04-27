import React, { useEffect, useState } from "react";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import {
  AutocompleteOption,
  PipelineDefinition,
  PipelineStageDefinition,
  PipelineStageDefinitionForm,
} from "@/types/pipelines";
import FargateResourceSelector from "@/components/ui/FargateResourceSelector";
import StageTable from "./StageTable";
import StageModal from "./StageModal";
import {
  ParameterTemplate,
  PipelineStageTemplate,
  PipelineTemplate,
} from "@/types/pipeline_templates";
import { AdminOrganization } from "@/types/user";
import Autocomplete from "@/components/ui/Autocomplete";
import PipelineParameter from "@/components/ui/kitsa-admin/pipelines/PipelineParamter";

// Initialize the countries library
countries.registerLocale(en);

// Validation schema
const pipelineDefinitionSchema = Yup.object({
  pipeline_id: Yup.string()
    .required("pipeline_id is required")
    .min(2, "ID must be at least 2 characters")
    .max(100, "ID must not exceed 100 characters")
    .trim(),
  pipeline_name: Yup.string()
    .required("pipeline_name is required")
    .min(2, "Name must be at least 2 characters")
    .max(255, "Name must not exceed 255 characters")
    .trim(),
  ecs_params: Yup.string().required("SSM Parameter is required").trim(),
  resource_config: Yup.object({
    cpu: Yup.number().required(),
    memory: Yup.number().required(),
  }).required(),
  stages: Yup.array(
    Yup.object({
      id: Yup.number().optional(),
      stage_id: Yup.string().required(),
      stage_name: Yup.string().required(),
      display_order: Yup.number().required(),
    })
  ).required(),
  parameters: Yup.array(
    Yup.object().shape({
      name: Yup.string().required("Parameter name is required"),
      param_type: Yup.string().required("Parameter type is required"),
      default: Yup.string().required("Default value is required"),
      choices: Yup.array(Yup.string()).notRequired(),
    })
  ).required(),
});

type pipelineDefinitionFormValues = Yup.InferType<
  typeof pipelineDefinitionSchema
>;

// Add/Edit Organization Modal Component
export default function PipelineDefinitionModal({
  isOpen,
  onClose,
  definition,
  onSave,
  mode = "edit",
  templates,
  organizations,
}: {
  isOpen: boolean;
  onClose: () => void;
  definition?: PipelineDefinition | null;
  onSave: (data: any) => Promise<void>;
  mode?: "add" | "edit";
  templates: PipelineTemplate[];
  organizations: AdminOrganization[];
}) {
  const [loading, setLoading] = useState(false);
  const [selectedStage, setSelectedStage] =
    useState<PipelineStageDefinition | null>(null);
  const [showStageModal, setShowStageModal] = useState(false);
  const [stageEditMode, setStageEditMode] = useState(false);
  const [stages, setStages] = useState<PipelineStageDefinition[]>([]);
  const [templateOptions, setTemplateOptions] = useState<AutocompleteOption[]>(
    []
  );
  const [selectedTemplateOption, setSelectedTemplateOption] =
    useState<AutocompleteOption | null>(null);
  const [parameters, setParameters] = useState<ParameterTemplate[]>([]);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
    clearErrors,
    watch,
  } = useForm<pipelineDefinitionFormValues>({
    resolver: yupResolver(pipelineDefinitionSchema),
    defaultValues: {
      pipeline_id: "",
      pipeline_name: "",
      ecs_params: "",
      resource_config: {
        cpu: 1024,
        memory: 2048,
      },
      stages: [],
      parameters: [],
    },
  });

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Function to convert template stages to pipeline stage definitions
  const convertTemplateStages = (
    templateStages: PipelineStageTemplate[],
    pipelineId: string
  ): PipelineStageDefinition[] => {
    return templateStages.map((stage, index) => ({
      id: undefined, // New stage, no ID yet
      pipeline_id: pipelineId,
      stage_id: stage.stage_id,
      stage_name: stage.stage_name,
      stage_description: stage.stage_description || "",
      display_order: index + 1,
      stage_run_config: stage.stage_run_config || {},
      parameters: stage.parameters.map((param) => ({
        ...param,
        stages: [],
        default: param.default.toString(),
      })),
    }));
  };

  // Function to apply template to form
  const applyTemplateToForm = (template: PipelineTemplate) => {
    try {
      // Update form values using setValue
      setValue("pipeline_name", template.pipeline_name);
      setValue("ecs_params", template.ecs_params);

      // Keep existing resource config or use defaults
      const [biggest, ..._] = template.stages
        .map(({ resource_config }) => resource_config)
        .sort((a, b) => b.cpu - a.cpu);
      setValue(
        "resource_config",
        biggest || {
          cpu: 1024,
          memory: 2048,
        }
      );

      // Apply template parameters
      setValue("parameters", template.parameters ? template.parameters : []);

      // Convert and set stages
      const templateStages = convertTemplateStages(
        template.stages || [],
        template.pipeline_id
      );
      setStages(templateStages);
      setValue("stages", templateStages, { shouldDirty: true });

      // Clear any existing errors
      clearErrors();
      clearMessage();

      // Show success message
      setMessage(`Template "${template.pipeline_name}" applied successfully!`);
      setMessageType("success");
    } catch (error) {
      console.error("Error applying template:", error);
      setMessage("Failed to apply template. Please try again.");
      setMessageType("error");
    }
  };

  // Reset form to default values
  const resetFormToDefaults = () => {
    const defaultValues = {
      pipeline_id: "",
      pipeline_name: "",
      ecs_params: "",
      resource_config: {
        cpu: 1024,
        memory: 2048,
      },
      stages: [],
      parameters: [],
    };

    reset(defaultValues);
    setStages([]);
    setParameters([]);
    setSelectedTemplateOption(null);
    clearMessage();
    clearErrors();
  };

  // Populate form when definition changes or mode changes
  useEffect(() => {
    if (mode === "edit" && definition) {
      reset({
        pipeline_id: definition.pipeline_id || "",
        pipeline_name: definition.pipeline_name || "",
        ecs_params: definition.ecs_params || "",
        resource_config: definition.resource_config || {
          cpu: 1024,
          memory: 2048,
        },
        stages: definition.stages || [],
        parameters: definition.parameters || [],
      });
      setStages(definition.stages || []);
      setParameters(
        (definition.parameters || []).map((item) => ({
          ...item,
          default: item.default.toString(),
        }))
      );
    } else {
      // Reset form for add mode
      resetFormToDefaults();
    }

    // Clear messages when modal opens/closes or mode changes
    clearMessage();
    clearErrors();
  }, [definition, mode, reset, clearErrors]);

  // Update template options when templates change
  useEffect(() => {
    setTemplateOptions(
      templates.map((template) => ({
        label: template.pipeline_name,
        value: template.pipeline_id,
      }))
    );
  }, [templates]);

  useEffect(() => {
    if (!selectedTemplateOption) return;

    const curTemplate = templates.find(
      (item) => item.pipeline_id === selectedTemplateOption.value
    );

    if (!curTemplate) return;

    const [biggest, ..._] = curTemplate.stages
      .filter((item) => stages.map((_) => _.stage_id).includes(item.stage_id))
      .map(({ resource_config }) => resource_config)
      .sort((a, b) => b.cpu - a.cpu);

    if (!biggest) return;

    setValue(
      "resource_config",
      biggest || {
        cpu: 1024,
        memory: 2048,
      }
    );
  }, [stages]);

  // Handle template selection - this is the key functionality
  useEffect(() => {
    if (!selectedTemplateOption || mode !== "add") return;

    const template = templates.find(
      (item) => item.pipeline_id === selectedTemplateOption.value
    );

    if (template) {
      applyTemplateToForm(template);
      setParameters(
        template.parameters.map((item) => ({
          ...item,
          default:
            item.param_type === "organization" ? "" : item.default.toString(),
        }))
      );
    }
  }, [selectedTemplateOption, templates, mode]);

  const onSubmit = async (data: pipelineDefinitionFormValues) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData = {
        pipeline_id: data.pipeline_id,
        pipeline_name: data.pipeline_name,
        ecs_params: data.ecs_params,
        resource_config: data.resource_config,
        stages: stages.map((stage, idx) => ({
          ...stage,
          display_order: idx + 1,
        })),
        parameters: parameters.map((item) => ({ ...item, stages: [] })),
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      if (mode === "add") {
        resetFormToDefaults();
      }
      clearErrors();
      onClose();
    } catch (error) {
      console.error(
        `Error ${mode === "add" ? "creating" : "saving"} pipeline definition:`,
        error
      );

      let errorMessage = `Failed to ${
        mode === "add" ? "create" : "update"
      } pipeline definition. Please try again.`;

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your pipeline definition information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "A pipeline definition with this name already exists.";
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

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
  };

  const handleClose = () => {
    // Reset form when closing
    if (mode === "add") {
      resetFormToDefaults();
    }
    clearErrors();
    clearMessage();
    onClose();
  };

  const onStageEditClick = (row: PipelineStageDefinition) => {
    setSelectedStage(row);
    setStageEditMode(true);
    setShowStageModal(true);
  };

  const onStageRemoveClick = (row: PipelineStageDefinition) => {
    const updatedStages = stages.filter(
      (stage) => stage.stage_id !== row.stage_id
    );
    setStages(updatedStages);
    setValue("stages", updatedStages, { shouldDirty: true });
  };

  // const onStageAddClick = () => {
  //   const currentPipelineId = watch("pipeline_id");
  //   setSelectedStage({
  //     pipeline_id: currentPipelineId || "",
  //     stage_id: "",
  //     stage_name: "",
  //     stage_description: "",
  //     display_order: stages.length + 1,
  //     stage_run_config: {},
  //   });
  //   setStageEditMode(false);
  //   setShowStageModal(true);
  // };

  // Handle template selection change
  const handleTemplateChange = (option: AutocompleteOption | null) => {
    setSelectedTemplateOption(option);

    if (!option) {
      // If template is cleared, show confirmation
      if (stages.length > 0 || watch("pipeline_id") || watch("pipeline_name")) {
        const shouldReset = window.confirm(
          "Clearing the template will reset all form data. Are you sure?"
        );
        if (shouldReset) {
          resetFormToDefaults();
        }
      }
    }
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
    mode === "add" ? "Add Pipeline Definition" : "Edit Pipeline Definition";
  const submitButtonText =
    mode === "add" ? "Add New Pipeline Definition" : "Save Changes";
  const loadingText = mode === "add" ? "Creating..." : "Saving...";

  const stageModalSaveHandler = (data: PipelineStageDefinitionForm) => {
    if (stageEditMode) {
      const updatedStages = stages.map((stage) =>
        stage.stage_id === data.stage_id ? { ...data } : stage
      );
      setStages(updatedStages);
      setValue("stages", updatedStages, { shouldDirty: true });
    } else {
      const newStages = [...stages, data];
      setStages(newStages);
      setValue("stages", newStages, { shouldDirty: true });
    }
  };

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
            {/* Pipeline Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Pipeline Information
              </div>

              {mode === "add" && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pipeline Template
                  </label>
                  <Autocomplete
                    options={templateOptions}
                    value={selectedTemplateOption}
                    onChange={handleTemplateChange}
                    placeholder="Select a pipeline template (optional)"
                    isDisabled={loading}
                    menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                    menuPosition="fixed"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Selecting a template will populate the form with predefined
                    values
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Pipeline ID"
                    fullWidth
                    required
                    readOnly={mode === "edit"}
                    error={!!errors.pipeline_id}
                    helperText={errors.pipeline_id?.message}
                    placeholder="Enter pipeline ID"
                    disabled={loading}
                    {...register("pipeline_id")}
                    onChange={(e) => {
                      clearMessage();
                      register("pipeline_id").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-2">
                  <TextField
                    label="Pipeline Name"
                    fullWidth
                    required
                    error={!!errors.pipeline_name}
                    helperText={errors.pipeline_name?.message}
                    placeholder="Enter pipeline name"
                    disabled={loading}
                    {...register("pipeline_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("pipeline_name").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-2">
                  <TextField
                    label="SSM Parameter for Task definitions"
                    fullWidth
                    required
                    readOnly={mode === "edit"}
                    error={!!errors.ecs_params}
                    helperText={errors.ecs_params?.message}
                    placeholder="SSM Parameter name"
                    disabled={loading}
                    {...register("ecs_params")}
                    onChange={(e) => {
                      clearMessage();
                      register("ecs_params").onChange(e);
                    }}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name="resource_config"
                    control={control}
                    render={({ field, fieldState }) => (
                      <FargateResourceSelector
                        value={field.value}
                        onChange={field.onChange}
                        disabled={loading}
                        error={!!fieldState.error}
                      />
                    )}
                  />
                </div>
              </div>
            </MainCard>
          </form>

          {parameters.length > 0 && (
            <MainCard className="p-6 mt-3" border={true}>
              <div className="text-lg font-semibold mb-6">
                Parameters
                {mode === "edit" && (
                  <h6 className="text-sm font-normal">
                    Please edit the parameters in parameter settings
                  </h6>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {parameters.map((param, index) => (
                  <div className="col-span-1" key={index}>
                    <PipelineParameter
                      parameter={param}
                      value={param.default}
                      readonly={param.readonly}
                      organizations={organizations}
                      onChange={(newValue) => {
                        const updatedParameters = parameters.map((param, idx) =>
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
              </div>
            </MainCard>
          )}

          <MainCard className="p-6 mt-3" border={true}>
            <div className="flex items-center justify-between mb-6">
              <div className="text-lg font-semibold">Stage definitions</div>
              <div className="text-sm text-gray-500">
                {stages.length} stage{stages.length !== 1 ? "s" : ""}
              </div>
            </div>

            <div>
              <StageTable
                stages={stages}
                onEdit={onStageEditClick}
                onRemove={onStageRemoveClick}
              />
              {/* <Button
                startIcon={<PlusOutlined />}
                title="Add New Stage"
                variant="primary"
                onClick={onStageAddClick}
                className="mt-4 ml-3"
                disabled={loading}
              /> */}
            </div>
          </MainCard>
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
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || (!isDirty && mode === "edit")}
          />
        </div>
      </div>

      <StageModal
        definition={selectedStage}
        mode={stageEditMode ? "edit" : "add"}
        isOpen={showStageModal}
        onClose={() => setShowStageModal(false)}
        onSave={(data: PipelineStageDefinitionForm) => {
          stageModalSaveHandler(data);
        }}
        existingStages={stages}
        parameterTemplates={selectedStage?.parameters}
      />
    </div>
  );
}
