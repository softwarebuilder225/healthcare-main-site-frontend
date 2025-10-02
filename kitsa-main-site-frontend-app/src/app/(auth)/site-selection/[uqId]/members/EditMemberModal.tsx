"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import ProfileImage from "@/components/ui/ProfileImage";
import { SiteSelectionTeamMember, UpdateSiteSelectionMemberFormData } from "@/types/site-agent";

// Validation schema
const protocolMemberSchema = Yup.object({
  role: Yup.string().required("Role selection is required"),
  can_edit: Yup.boolean().default(false),
  can_manage_team: Yup.boolean().default(false),
});

type ProtocolMemberFormValues = Yup.InferType<typeof protocolMemberSchema>;

// Edit Protocol Member Modal Component
export default function EditProtocolMemberModal({
  isOpen,
  onClose,
  protocolMember,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  protocolMember: SiteSelectionTeamMember;
  onSave: (data: UpdateSiteSelectionMemberFormData) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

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
    formState: { errors },
    clearErrors,
  } = useForm<ProtocolMemberFormValues>({
    resolver: yupResolver(protocolMemberSchema),
    defaultValues: {
      role: protocolMember.role,
      can_edit: protocolMember.can_edit,
      can_manage_team: protocolMember.can_manage_team,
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
      reset({
        role: protocolMember.role,
        can_edit: protocolMember.can_edit,
        can_manage_team: protocolMember.can_manage_team,
      });

      // Clear messages when modal opens
      clearMessage();
      clearErrors();
    }
  }, [isOpen, protocolMember, reset, clearErrors]);

  const onSubmit = async (data: ProtocolMemberFormValues) => {
    setLoading(true);
    clearMessage(); // Clear any existing messages

    try {
      // Convert form data to the expected format
      const formData: UpdateSiteSelectionMemberFormData = {
        role: data.role,
        can_edit: data.can_edit,
        can_manage_team: data.can_manage_team,
      };

      await onSave(formData);

      // Success will be handled by parent component
      // Parent will close modal, so just reset form here
      reset({
        role: "",
        can_edit: false,
        can_manage_team: false,
      });
      clearErrors();
      // Remove onClose() - let parent handle closing
    } catch (error) {
      console.error("Error updating member:", error);

      const errorMessage = (error as Error)?.message || "Failed to update member. Please try again.";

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
      role: "",
      can_edit: false,
      can_manage_team: false,
    });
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

  const submitButtonText = loading ? "Updating..." : "Update";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Edit Team Member
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
            disabled={loading}
          >
            <CloseOutlined className="text-xl" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit, onFormError)} className="p-6">
          {renderMessage()}

          <div className="space-y-6">
            {/* User Info (Read-only) */}
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="flex items-center gap-3">
                <ProfileImage
                  src={
                    protocolMember.details?.profile_photo_thumbnail_url ||
                    "/images/profile.png"
                  }
                  alt={protocolMember.details?.name || "User"}
                  className="w-10 h-10 rounded-full object-cover border"
                />
                <div>
                  <div className="font-medium text-gray-900">
                    {protocolMember.details?.name || `User ID: ${protocolMember.user_id}`}
                  </div>
                  <div className="text-sm text-gray-500">
                    {protocolMember.details?.email || "—"}
                  </div>
                </div>
              </div>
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
              endIcon={loading ? <LoadingOutlined className="animate-spin" /> : undefined}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
