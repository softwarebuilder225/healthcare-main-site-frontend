"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";
import Spin from "@/components/ui/Spin";
import { ActiveOrgUser } from "@/types/user";
import { NewSiteSelectionMemberFormData } from "@/types/site-agent";

// Define AutocompleteOption type
interface AutocompleteOption {
  label: string;
  value: string;
}

// Validation schema
const protocolMemberSchema = Yup.object({
  user_id: Yup.number().required("User selection is required"),
  role: Yup.string().required("Role selection is required"),
  can_edit: Yup.boolean().default(false),
  can_manage_team: Yup.boolean().default(false),
});

type ProtocolMemberFormValues = Yup.InferType<typeof protocolMemberSchema>;

// Add Site Selection Member Modal Component
export default function NewProtocolMemberModal({
  isOpen,
  loading,
  onClose,
  orgUsers,
  onSave,
}: {
  isOpen: boolean;
  loading: boolean;
  onClose: () => void;
  orgUsers: ActiveOrgUser[];
  onSave: (data: NewSiteSelectionMemberFormData) => Promise<void>;
}) {
  const [selectedUser, setSelectedUser] = useState<AutocompleteOption | null>(null);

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
    setValue,
    formState: { errors },
    clearErrors,
  } = useForm<ProtocolMemberFormValues>({
    resolver: yupResolver(protocolMemberSchema),
    defaultValues: {
      user_id: 0,
      role: "",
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
      setSelectedUser(null);
      // Reset form for add mode
      reset({
        user_id: 0,
        role: "",
        can_edit: false,
        can_manage_team: false,
      });

      // Clear messages when modal opens
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: ProtocolMemberFormValues) => {
    if (!selectedUser) {
      setMessage("Please select a user");
      setMessageType("error");
      return;
    }
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: NewSiteSelectionMemberFormData = {
        user_id: parseInt(selectedUser.value),
        role: data.role,
        can_edit: data.can_edit,
        can_manage_team: data.can_manage_team,
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Parent will close modal, so just reset form here
      reset({
        user_id: 0,
        role: "",
        can_edit: false,
        can_manage_team: false,
      });
      setSelectedUser(null);
      clearErrors();
      // Remove onClose() - let parent handle closing
    } catch (error) {
      console.error("Error adding new member:", error);

      const errorMessage = (error as Error)?.message || "Failed to add new member. Please try again.";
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
      user_id: 0,
      role: "",
      can_edit: false,
      can_manage_team: false,
    });
    setSelectedUser(null);
    clearErrors();
    clearMessage();
    onClose();
  };

  // Create user options for dropdown
  const userOptions: AutocompleteOption[] = orgUsers.map((user) => ({
    label: `${user.name} (${user.email})`,
    value: user.user_id.toString(),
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

  const submitButtonText = loading ? "Adding..." : "Add";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Add New Team Member
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <CloseOutlined className="text-xl" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit, onFormError)} className="p-6">
          {renderMessage()}

          <div className="space-y-6">
            {/* User Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User <span className="text-red-500">*</span>
              </label>
              <Autocomplete
                options={userOptions}
                value={selectedUser}
                onChange={(option: AutocompleteOption | null) => {
                  setSelectedUser(option);
                  setValue("user_id", option ? parseInt(option.value) : 0);
                  clearMessage();
                }}
                placeholder="Select a user"
                isDisabled={loading}
              />
              {errors.user_id && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.user_id.message}
                </p>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register("role")}
                onChange={(e) => {
                  register("role").onChange(e);
                  clearMessage();
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter role"
                disabled={loading}
              />
              {errors.role && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Permissions */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Permissions
              </label>
              <div className="space-y-2">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("can_edit")}
                    onChange={(e) => {
                      register("can_edit").onChange(e);
                      clearMessage();
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-700">Can Edit</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("can_manage_team")}
                    onChange={(e) => {
                      register("can_manage_team").onChange(e);
                      clearMessage();
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-700">
                    Can Manage Team
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
            <Button
              variant="tertiary"
              title="Cancel"
              onClick={handleClose}
              disabled={loading}
            />
            <Button
              variant="secondary"
              title={submitButtonText}
              type="submit"
              disabled={loading}
              endIcon={loading ? <Spin size="small" color="white" /> : undefined}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
