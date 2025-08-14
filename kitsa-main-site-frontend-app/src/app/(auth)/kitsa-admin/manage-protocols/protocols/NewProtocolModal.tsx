import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { ActiveOrgUser, AdminOrganization } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";
import { ProtocolFormData } from "@/types/protocol-agent";
import Autocomplete from "@/components/ui/Autocomplete";

// Validation schema
const protocolSchema = Yup.object({
  org_id: Yup.number().required("org_id is required").min(1),
  admin_user_id: Yup.number().required("User selection is required").min(1),
  role: Yup.string().required().default("admin"),
  can_edit: Yup.bool().default(true).required(),
  can_manage_team: Yup.bool().required().default(true),
  trial_id: Yup.string().required(),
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
  const [selectedUser, setSelectedUser] = useState<AutocompleteOption | null>(
    null
  );
  const [userOptions, setUserOptions] = useState<AutocompleteOption[]>([]);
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
      admin_user_id: 0,
      role: "admin",
      can_edit: true,
      can_manage_team: true,
      org_id: 0,
      trial_id: "",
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
        admin_user_id: 0,
        role: "admin",
        can_edit: true,
        can_manage_team: true,
        org_id: 0,
        trial_id: "",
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

    setUserOptions(
      curOrgObject.users.map((user) => ({
        label: `${user.name}(${user.email})`,
        value: user.user_id.toString(),
      }))
    );
    setSelectedUser(null);
  }, [selectedOrg]);

  useEffect(() => {
    if (!selectedUser) return;

    setValue("admin_user_id", parseInt(selectedUser.value));
  }, [selectedUser]);

  useEffect(() => {
    if (!selectedWorkflow) return;

    setValue("workflow_definition_id", parseInt(selectedWorkflow.value));
  }, [selectedWorkflow]);

  const onSubmit = async (data: ProtocolFormValues) => {
    if (!selectedUser || !selectedOrg || !selectedWorkflow) {
      return;
    }
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: ProtocolFormData = {
        admin_user_id: data.admin_user_id,
        role: data.role,
        can_edit: data.can_edit,
        can_manage_team: data.can_manage_team,
        org_id: data.org_id,
        workflow_definition_id: data.workflow_definition_id,
        trial_id: data.trial_id,
        protocol_version_name: data.protocol_version_name,
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      reset({
        admin_user_id: 0,
        role: "admin",
        can_edit: true,
        can_manage_team: true,
        org_id: 0,
        trial_id: "",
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
      admin_user_id: 0,
      role: "admin",
      can_edit: true,
      can_manage_team: true,
      org_id: 0,
      trial_id: "",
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

                {/* Admin Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Admin <span className="text-red-500">*</span>
                  </label>
                  <Autocomplete
                    options={userOptions}
                    value={selectedUser}
                    onChange={setSelectedUser}
                  />
                  {errors.admin_user_id && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.admin_user_id.message}
                    </p>
                  )}
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="role"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        id="role"
                        type="text"
                        value={field.value}
                        required
                        error={!!errors.role}
                        {...register("role")}
                      />
                    )}
                    disabled={loading}
                  />
                </div>

                {/* Permissions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Permissions
                  </label>
                  <div className="space-y-3">
                    {/* Can Edit Checkbox */}
                    <div className="flex items-center">
                      <Controller
                        name="can_edit"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="checkbox"
                            id="can_edit"
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              clearMessage();
                            }}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
                          />
                        )}
                      />
                      <label
                        htmlFor="can_edit"
                        className="ml-2 text-sm text-gray-700"
                      >
                        Can Edit Protocol Content
                      </label>
                    </div>

                    {/* Can Manage Team Checkbox */}
                    <div className="flex items-center">
                      <Controller
                        name="can_manage_team"
                        control={control}
                        render={({ field }) => (
                          <input
                            type="checkbox"
                            id="can_manage_team"
                            checked={field.value}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              clearMessage();
                            }}
                            disabled={loading}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
                          />
                        )}
                      />
                      <label
                        htmlFor="can_manage_team"
                        className="ml-2 text-sm text-gray-700"
                      >
                        Can Manage Team Members
                      </label>
                    </div>
                  </div>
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
            disabled={
              loading || !selectedUser || !selectedWorkflow || !selectedOrg
            }
          />
        </div>
      </div>
    </div>
  );
}
