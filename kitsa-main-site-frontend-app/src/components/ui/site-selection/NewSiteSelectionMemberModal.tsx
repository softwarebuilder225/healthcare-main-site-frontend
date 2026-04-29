"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Autocomplete from "@/components/ui/Autocomplete";
import { ActiveOrgUser } from "@/types/user";
import { NewSiteSelectionMemberFormData } from "@/types/site-agent";

// Define AutocompleteOption type
interface AutocompleteOption {
  label: string;
  value: string;
}

// Validation schema
const siteSelectionMemberSchema = Yup.object({
  user_id: Yup.number().required("User selection is required"),
  role: Yup.string().required("Role selection is required"),
  can_edit: Yup.boolean().default(false),
  can_manage_team: Yup.boolean().default(false),
});

type SiteSelectionMemberFormValues = Yup.InferType<
  typeof siteSelectionMemberSchema
>;

// Add Site Selection Member Modal Component
export default function NewSiteSelectionMemberModal({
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
  const [selectedUser, setSelectedUser] = useState<AutocompleteOption | null>(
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
    setValue,
    formState: { errors },
    clearErrors,
  } = useForm<SiteSelectionMemberFormValues>({
    resolver: yupResolver(siteSelectionMemberSchema),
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

  const onSubmit = async (data: SiteSelectionMemberFormValues) => {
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

      const errorMessage =
        (error as Error)?.message ||
        "Failed to add new member. Please try again.";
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
      info: "bg-primary/5 border-primary/20 text-kitsa-navy",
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
          className="absolute top-3 right-3 text-current hover:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Team Member"
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="tertiary"
            title="Cancel"
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2"
          />
          <Button
            variant="secondary"
            title={loading ? "Adding..." : "Add"}
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={loading}
            endIcon={
              loading ? <LoadingOutlined className="animate-spin" /> : undefined
            }
            className="px-6 py-2"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        {renderMessage()}

        <div className="space-y-6">
          {/* User Selection */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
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
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
              menuPosition="fixed"
            />
            {errors.user_id && (
              <p className="mt-1 text-sm text-red-600">
                {errors.user_id.message}
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("role")}
              onChange={(e) => {
                register("role").onChange(e);
                clearMessage();
              }}
              className="w-full px-4 py-2 border border-border rounded-md focus:ring-2 focus:ring-ring focus:border-transparent"
              placeholder="Enter role"
              disabled={loading}
            />
            {errors.role && (
              <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
            )}
          </div>

          {/* Permissions */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-foreground">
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
                  className="w-4 h-4 text-primary border-border rounded focus:ring-ring"
                  disabled={loading}
                />
                <span className="text-sm text-foreground">Can Edit</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("can_manage_team")}
                  onChange={(e) => {
                    register("can_manage_team").onChange(e);
                    clearMessage();
                  }}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-ring"
                  disabled={loading}
                />
                <span className="text-sm text-foreground">Can Manage Team</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
