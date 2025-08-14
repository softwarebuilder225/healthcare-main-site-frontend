import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import { ActiveOrgUser } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";
import { NewProtocolMemberFormData } from "@/types/protocol-agent";
import Autocomplete from "@/components/ui/Autocomplete";

// Validation schema
const protocolMemberSchema = Yup.object({
  user_id: Yup.number().required("User selection is required"),
  role: Yup.string().required("Role selection is required"),
  can_edit: Yup.bool().default(false),
  can_manage_team: Yup.bool().default(false),
});

type ProtocolMemberFormValues = Yup.InferType<typeof protocolMemberSchema>;

// Role options
const roleOptions: AutocompleteOption[] = [
  { label: "Viewer", value: "viewer" },
  { label: "Editor", value: "editor" },
  { label: "Admin", value: "admin" },
];

// Add Protocol Member Modal Component
export default function NewProtocolMemberModal({
  isOpen,
  onClose,
  orgUsers,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  orgUsers: ActiveOrgUser[];
  onSave: (data: NewProtocolMemberFormData) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AutocompleteOption | null>(
    null
  );
  const [selectedRole, setSelectedRole] = useState<AutocompleteOption | null>(
    null
  );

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
    clearErrors,
  } = useForm<ProtocolMemberFormValues>({
    resolver: yupResolver(protocolMemberSchema),
    defaultValues: {
      user_id: orgUsers.length > 0 ? orgUsers[0].user_id : 0,
      role: "viewer",
      can_edit: false,
      can_manage_team: false,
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
      reset({
        user_id: orgUsers.length > 0 ? orgUsers[0].user_id : 0,
        role: "viewer",
        can_edit: false,
        can_manage_team: false,
      });

      // Clear messages when modal opens
      clearMessage();
      clearErrors();
    }
  }, [isOpen, orgUsers, reset, clearErrors]);

  const onSubmit = async (data: ProtocolMemberFormValues) => {
    if (!selectedUser || !selectedRole) {
      return;
    }
    setLoading(true);
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: NewProtocolMemberFormData = {
        user_id: parseInt(selectedUser.value),
        role: selectedRole.value,
        can_edit: data.can_edit,
        can_manage_team: data.can_manage_team,
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Clear form and close modal
      reset({
        user_id: orgUsers.length > 0 ? orgUsers[0].user_id : 0,
        role: "viewer",
        can_edit: false,
        can_manage_team: false,
      });
      clearErrors();
      onClose();
    } catch (error) {
      console.error("Error adding new member:", error);

      let errorMessage = "Failed to add new member. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("validation")) {
          errorMessage = "Please check your member information and try again.";
        } else if (error.message.toLowerCase().includes("duplicate")) {
          errorMessage = "This user is already a member of this protocol.";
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
    clearMessage();
  };

  const handleClose = () => {
    // Reset form when closing
    reset({
      user_id: orgUsers.length > 0 ? orgUsers[0].user_id : 0,
      role: "viewer",
      can_edit: false,
      can_manage_team: false,
    });
    clearErrors();
    clearMessage();
    onClose();
  };

  // Create user options for dropdown
  const userOptions = orgUsers.map((user) => ({
    label: `${user.name} (${user.email})`,
    value: user.user_id,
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

  const submitButtonText = "Add Protocol Member";
  const loadingText = "Adding Member...";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add New Protocol Member</h2>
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
              <div className="text-lg font-semibold mb-6">
                Member Information
              </div>

              <div className="space-y-6">
                {/* User Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select User <span className="text-red-500">*</span>
                  </label>
                  <Autocomplete
                    options={userOptions}
                    value={selectedUser}
                    onChange={setSelectedUser}
                  />
                  {errors.user_id && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.user_id.message}
                    </p>
                  )}
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <Autocomplete
                    options={roleOptions}
                    onChange={setSelectedRole}
                    value={selectedRole}
                  />
                  {errors.role && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.role.message}
                    </p>
                  )}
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
            disabled={loading || !selectedUser || !selectedRole}
          />
        </div>
      </div>
    </div>
  );
}
