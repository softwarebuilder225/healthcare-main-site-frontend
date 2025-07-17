import React, { useEffect, useState } from "react";
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import ActionCell from "@/components/ui/table/cell/ActionCell";
import { useAuth } from "@/components/Contexts/AuthContext";
import {
  PipelineDefinition,
  PipelineDefinitionForm,
  PipelineStageDefinition,
  PipelineStageDefinitionForm,
} from "@/types/pipelines";
import FargateResourceSelector from "@/components/ui/FargateResourceSelector";
import DraggableStagesTable from "./StageTable";
import StageModal from "./StageModal";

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
  resource_config: Yup.object({
    cpu: Yup.number().required(),
    memory: Yup.number().required(),
  }).required(),
  stages: Yup.array(
    Yup.object({
      id: Yup.number().optional(),
      stage_id: Yup.string().required(),
      stage_name: Yup.string().required(),
      stage_description: Yup.string().required(),
      display_order: Yup.number().required(),
      stage_run_config: Yup.object().required(),
    })
  ).required(),
  parameters: Yup.array(Yup.object()),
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
}: {
  isOpen: boolean;
  onClose: () => void;
  definition?: PipelineDefinition | null;
  onSave: (data: PipelineDefinitionForm) => Promise<void>;
  mode?: "add" | "edit";
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [selectedStage, setSelectedStage] =
    useState<PipelineStageDefinition | null>(null);
  const [showStageModal, setShowStageModal] = useState(false);
  const [stageEditMode, setStageEditMode] = useState(false);
  const [stages, setStages] = useState<PipelineStageDefinition[]>([]);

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
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<pipelineDefinitionFormValues>({
    resolver: yupResolver(pipelineDefinitionSchema),
    defaultValues: {
      pipeline_id: "",
      pipeline_name: "",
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

  // Populate form when organization changes or mode changes
  useEffect(() => {
    if (mode === "edit" && definition) {
      reset({
        pipeline_id: definition.pipeline_id || "",
        pipeline_name: definition.pipeline_name || "",
        resource_config: definition.resource_config || {
          cpu: 1024,
          memory: 2048,
        },
        stages: definition.stages || [],
        parameters: definition.parameters || [],
      });
    } else {
      // Reset form for add mode
      reset({
        pipeline_id: "",
        pipeline_name: "",
        resource_config: {
          cpu: 1024,
          memory: 2048,
        },
        stages: [],
        parameters: [],
      });
    }

    // Clear messages when modal opens/closes or mode changes
    clearMessage();
    clearErrors();
  }, [definition, mode, user?.id, reset, clearErrors]);

  useEffect(() => {
    setStages(definition?.stages || []);
  }, [definition]);

  const onSubmit = async (data: pipelineDefinitionFormValues) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: PipelineDefinitionForm = {
        pipeline_id: data.pipeline_id,
        pipeline_name: data.pipeline_name,
        resource_config: data.resource_config,
        stages: stages.map((stage, idx) => ({
          ...stage,
          display_order: idx + 1,
        })),
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      if (mode === "add") {
        reset({
          pipeline_id: "",
          pipeline_name: "",
          resource_config: {
            cpu: 1024,
            memory: 2048,
          },
          stages: [],
          parameters: [],
        });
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
          errorMessage =
            "An pipeline definition with this name already exists.";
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
        pipeline_id: "",
        pipeline_name: "",
        resource_config: {
          cpu: 1024,
          memory: 2048,
        },
        stages: [],
        parameters: [],
      });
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
    setStages(stages.filter((stage) => stage.stage_id !== row.stage_id));
  };

  const onStageAddClick = () => {
    setSelectedStage({
      pipeline_id: definition ? definition.pipeline_id : "",
      stage_id: "",
      stage_name: "",
      stage_description: "",
      display_order: 1,
      stage_run_config: {},
    });
    setStageEditMode(false);
    setShowStageModal(true);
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

  const stageColumns = [
    { label: "id", accessor: "stage_id", sortable: true },
    {
      label: "Name",
      accessor: "stage_name",
      sortable: true,
      renderCell: (row: PipelineStageDefinition, value: string) => (
        <div title={row.stage_description}>{value}</div>
      ),
    },
    {
      label: "Actions",
      accessor: "action",
      sortable: false,
      renderCell: (row: PipelineStageDefinition) => (
        <ActionCell
          buttons={[
            {
              icon: <EditOutlined className="text-blue-500" />,
              onClick: () => onStageEditClick(row),
              ariaLabel: "edit-pipeline-definition",
            },
            {
              icon: <DeleteOutlined className="text-red-500" />,
              onClick: () => onStageRemoveClick(row),
              ariaLabel: "delete-pipeline-definition",
            },
          ]}
        />
      ),
    },
  ];

  const stageModalSaveHandler = (data: PipelineStageDefinitionForm) => {
    if (stageEditMode) {
      setStages(
        stages.map((stage) => (stage.stage_id == data.stage_id ? data : stage))
      );
    } else {
      setStages([...stages, data]);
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Pipeline ID"
                    fullWidth
                    required
                    readOnly={mode === "edit"}
                    error={!!errors.pipeline_id}
                    helperText={errors.pipeline_id?.message}
                    placeholder="Enter organization pipeline_id"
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
                    placeholder="Enter organization pipeline_name"
                    disabled={loading}
                    {...register("pipeline_name")}
                    onChange={(e) => {
                      clearMessage();
                      register("pipeline_name").onChange(e);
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
                        helperText={
                          fieldState.error
                            ? "Please select a valid CPU/Memory pair."
                            : undefined
                        }
                      />
                    )}
                  />
                </div>
              </div>
            </MainCard>
          </form>
          <MainCard className="p-6 mt-3" border={true}>
            <div className="text-lg font-semibold mb-6">Stage definitions</div>

            <div>
              <DraggableStagesTable
                stages={stages}
                onReorder={setStages}
                onEdit={onStageEditClick}
                onRemove={onStageRemoveClick}
              />
              <Button
                startIcon={<PlusOutlined />}
                title="Add New Stage"
                variant="primary"
                onClick={onStageAddClick}
                className="mt-4 ml-3"
              />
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
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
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
      />
    </div>
  );
}
