import React, { useEffect, useState, useRef } from "react";
import Modal from "@/components/ui/Modal";
import { Hash } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

// Validation schema
const profileIdSchema = Yup.object({
  profile_id: Yup.string()
    .required("Profile ID is required")
    .min(1, "Profile ID cannot be empty")
    .max(255, "Profile ID cannot exceed 255 characters")
    .matches(
      /^[a-zA-Z0-9_-]+$/,
      "Profile ID can only contain alphanumeric characters (a-z, A-Z, 0-9), hyphens (-), and underscores (_)"
    ),
});

type ProfileIdFormValues = {
  profile_id: string;
};

interface ProfileIdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newProfileId: string) => Promise<void>;
  currentProfileId: string;
  loading: boolean;
}

export default function ProfileIdModal({
  isOpen,
  onClose,
  onConfirm,
  currentProfileId,
  loading,
}: ProfileIdModalProps) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Track previous isOpen state to detect when modal first opens
  const prevIsOpenRef = useRef(false);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
    setValue,
    watch,
    trigger,
  } = useForm<ProfileIdFormValues>({
    resolver: yupResolver(profileIdSchema) as any,
    defaultValues: {
      profile_id: "",
    },
    mode: "onChange",
  });

  // Reset form only when modal first opens (not when currentProfileId changes while open)
  useEffect(() => {
    // Only reset when modal transitions from closed to open
    if (isOpen && !prevIsOpenRef.current) {
      reset({
        profile_id: currentProfileId || "",
      });
      setMessage(null);
      clearErrors();
    }
    // Update ref to track current state
    prevIsOpenRef.current = isOpen;
  }, [isOpen, reset, clearErrors, currentProfileId]);

  const onSubmit = async (data: ProfileIdFormValues) => {
    setMessage(null);

    try {
      const newProfileId = data.profile_id.trim();

      if (newProfileId === currentProfileId) {
        setMessage({
          type: "info",
          text: "Profile ID is the same as the current one.",
        });
        return;
      }

      await onConfirm(newProfileId);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message || "Failed to update profile ID. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset();
    setMessage(null);
    clearErrors();
    prevIsOpenRef.current = false; // Reset ref when closing
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Profile ID"
      subtitle="Your profile ID is used in your public profile URL."
      headerIcon={<Hash className="h-5 w-5" />}
      size="lg"
      bodyClassName="p-6"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      {message && (
        <div className="mb-4">
          <InlineMessage
            type={message.type}
            message={message.text}
            onClose={() => setMessage(null)}
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              The Profile ID is used in the organization's URL. It can only
              contain alphanumeric characters (a-z, A-Z, 0-9), hyphens (-),
              and underscores (_).
            </p>
            <TextField
              label="Profile ID"
              fullWidth
              placeholder="Enter profile ID (alphanumeric, hyphens, underscores only)"
              value={watch("profile_id")}
              onChange={(e) => {
                setValue("profile_id", e.target.value, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                trigger("profile_id");
              }}
              disabled={loading}
              error={!!errors.profile_id}
              helperText={errors.profile_id?.message}
              required
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
