"use client";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import ProfileImage from "@/components/ui/ProfileImage";
import {
  SiteSelectionTeamMember,
  UpdateSiteSelectionMemberFormData,
} from "@/types/site-agent";

// Validation schema
const siteSelectionMemberSchema = Yup.object({
  role: Yup.string().required("Role selection is required"),
  can_edit: Yup.boolean().default(false),
  can_manage_team: Yup.boolean().default(false),
});

type SiteSelectionMemberFormValues = Yup.InferType<
  typeof siteSelectionMemberSchema
>;

// Edit Site Selection Member Modal Component
export default function EditSiteSelectionMemberModal({
  isOpen,
  isSaving,
  onClose,
  member,
  onSave,
}: {
  isOpen: boolean;
  isSaving: boolean;
  onClose: () => void;
  member: SiteSelectionTeamMember;
  onSave: (data: UpdateSiteSelectionMemberFormData) => Promise<void>;
}) {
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
  } = useForm<SiteSelectionMemberFormValues>({
    resolver: yupResolver(siteSelectionMemberSchema),
    defaultValues: {
      role: member.role,
      can_edit: member.can_edit,
      can_manage_team: member.can_manage_team,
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
        role: member.role,
        can_edit: member.can_edit,
        can_manage_team: member.can_manage_team,
      });

      // Clear messages when modal opens
      clearMessage();
      clearErrors();
    }
  }, [isOpen, member, reset, clearErrors]);

  const onSubmit = async (data: SiteSelectionMemberFormValues) => {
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

      const errorMessage =
        (error as Error)?.message ||
        "Failed to update member. Please try again.";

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
      title="Edit Team Member"
      size="lg"
      disableBackdropClose={isSaving}
      disableEscapeClose={isSaving}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="tertiary"
            title="Cancel"
            onClick={handleClose}
            disabled={isSaving}
            className="px-6 py-2"
          />
          <Button
            variant="secondary"
            title={isSaving ? "Updating..." : "Update"}
            onClick={handleSubmit(onSubmit, onFormError)}
            disabled={isSaving}
            endIcon={
              isSaving ? (
                <LoadingOutlined className="animate-spin" />
              ) : undefined
            }
            className="px-6 py-2"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        {renderMessage()}

        <div className="space-y-6">
          {/* User Info (Read-only) */}
          <div className="bg-background p-4 rounded-md">
            <div className="flex items-center gap-3">
              <ProfileImage
                src={
                  member.details?.profile_photo_thumbnail_url ||
                  "/images/profile.png"
                }
                alt={member.details?.name || "User"}
                className="w-10 h-10 rounded-full object-cover border"
              />
              <div>
                <div className="font-medium text-foreground">
                  {member.details?.name || `User ID: ${member.user_id}`}
                </div>
                <div className="text-sm text-muted-foreground">
                  {member.details?.email || "—"}
                </div>
              </div>
            </div>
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
              disabled={isSaving}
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
                  disabled={isSaving}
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
                  disabled={isSaving}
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
