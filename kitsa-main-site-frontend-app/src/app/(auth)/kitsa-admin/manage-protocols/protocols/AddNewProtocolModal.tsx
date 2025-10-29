import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { AdminOrganization } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";
import { ProtocolFormData } from "@/types/protocol-agent";
import Autocomplete from "@/components/ui/Autocomplete";

// Validation schema
const protocolSchema = Yup.object({
  org_id: Yup.number().required("org_id is required").min(1),
  trial_id: Yup.string().required(),
  trial_title: Yup.string().required("Trial title is required"),
  protocol_version_name: Yup.string().required(),
  workflow_definition_id: Yup.number().required().min(1),
});

type ProtocolFormValues = Yup.InferType<typeof protocolSchema>;

// Add Protocol Modal Component
export default function NewProtocolModal({
  isOpen,
  onClose,
  organizations,
  workflow_definitions,
  loading,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  organizations: AdminOrganization[];
  workflow_definitions: AutocompleteOption[];
  loading: boolean;
  onSave: (data: ProtocolFormData) => Promise<void>;
}) {
  const [selectedOrg, setSelectedOrg] = useState<AutocompleteOption | null>(
    null
  );
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<AutocompleteOption | null>(null);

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
    watch,
    formState: { errors },
    setValue,
    trigger,
    clearErrors,
  } = useForm<ProtocolFormValues>({
    resolver: yupResolver(protocolSchema),
    defaultValues: {
      org_id: 0,
      trial_id: "",
      trial_title: "",
      protocol_version_name: "",
      workflow_definition_id: 0,
    },
  });

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Populate form when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset form for add mode
      setSelectedWorkflow(null);
      setSelectedOrg(null);
      reset({
        org_id: 0,
        trial_id: "",
        trial_title: "",
        protocol_version_name: "",
        workflow_definition_id: 0,
      });

      // Clear messages when modal opens
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  useEffect(() => {
    if (!selectedOrg) return;

    const curOrgObject = organizations.find(
      (org) => org.org_id === parseInt(selectedOrg.value)
    );
    if (!curOrgObject) return;

    setValue("org_id", curOrgObject.org_id);
  }, [selectedOrg]);

  useEffect(() => {
    if (!selectedWorkflow) return;

    setValue("workflow_definition_id", parseInt(selectedWorkflow.value));
  }, [selectedWorkflow]);

  const onSubmit = async (data: ProtocolFormValues) => {
    if (!selectedOrg || !selectedWorkflow) {
      return;
    }
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: ProtocolFormData = {
        org_id: data.org_id,
        workflow_definition_id: data.workflow_definition_id,
        trial_id: data.trial_id,
        trial_title: data.trial_title,
        protocol_version_name: data.protocol_version_name,
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      reset({
        org_id: 0,
        trial_id: "",
        trial_title: "",
        protocol_version_name: "",
        workflow_definition_id: 0,
      });
      clearErrors();
      onClose();
    } catch (error) {
      console.error("Error adding new protocol:", error);

      let errorMessage = "Failed to add new protocol. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage =
            "Please check your protocol information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "This user is already a protocol of this protocol.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage = "You don't have permission to perform this action.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
    clearMessage();
  };

  const handleClose = () => {
    // Reset form when closing
    reset({
      org_id: 0,
      trial_id: "",
      trial_title: "",
      protocol_version_name: "",
      workflow_definition_id: 0,
    });
    clearErrors();
    clearMessage();
    onClose();
  };

  const orgOptions = organizations.map((org: AdminOrganization) => ({
    label: org.name,
    value: org.org_id,
  }));

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "",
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

  const submitButtonText = "Add";
  const loadingText = "Adding...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add New Protocol</h2>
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

          <form
            onSubmit={handleSubmit(onSubmit, onFormError)}
            className="space-y-6"
          >
            <MainCard className="p-6" border={true}>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Workflow definition{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Autocomplete
                    options={workflow_definitions}
                    value={selectedWorkflow}
                    onChange={setSelectedWorkflow}
                  />
                  {errors.workflow_definition_id && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.workflow_definition_id.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Organization <span className="text-red-500">*</span>
                  </label>
                  <Autocomplete
                    options={orgOptions}
                    value={selectedOrg}
                    onChange={setSelectedOrg}
                  />
                  {errors.org_id && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.org_id.message}
                    </p>
                  )}
                </div>

                {/* Others */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trial ID <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="trial_id"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        id="trial_id"
                        type="text"
                        value={field.value}
                        required
                        error={!!errors.trial_id}
                        {...register("trial_id")}
                      />
                    )}
                    disabled={loading}
                  />
                  {errors.trial_id && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.trial_id.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trial Title <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="trial_title"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        id="trial_title"
                        type="text"
                        value={field.value}
                        required
                        error={!!errors.trial_title}
                        {...register("trial_title")}
                      />
                    )}
                    disabled={loading}
                  />
                  {errors.trial_title && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.trial_title.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Protocol Version Name{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="protocol_version_name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        id="protocol_version_name"
                        type="text"
                        value={field.value}
                        required
                        error={!!errors.protocol_version_name}
                        {...register("protocol_version_name")}
                      />
                    )}
                    disabled={loading}
                  />
                  {errors.protocol_version_name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.protocol_version_name.message}
                    </p>
                  )}
                </div>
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
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading || !selectedWorkflow || !selectedOrg}
          />
        </div>
      </div>
    </div>
  );
}
