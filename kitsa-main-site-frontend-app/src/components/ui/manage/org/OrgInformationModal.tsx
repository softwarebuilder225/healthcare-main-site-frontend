import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema for organization information
const orgInfoSchema = Yup.object({
  website: Yup.string()
    .max(512, "Website URL must not exceed 512 characters")
    .optional(),
  phone: Yup.string().max(50, "Phone must not exceed 50 characters").optional(),
  email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true; // Optional field, so allow empty
      return validateEmail(value);
    })
    .optional(),
});

type OrgInfoFormValues = {
  website?: string;
  phone?: string;
  email?: string;
};

interface OrganizationInformationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: OrgInfoFormValues) => void;
  currentData: {
    website?: string;
    phone?: string;
    email?: string;
  };
  loading: boolean;
}

export default function OrganizationInformationModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: OrganizationInformationModalProps) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<OrgInfoFormValues>({
    resolver: yupResolver(orgInfoSchema) as any,
    defaultValues: {
      website: "",
      phone: "",
      email: "",
    },
    mode: "onChange",
  });

  // Reset form when modal opens (only when isOpen changes from false to true)
  useEffect(() => {
    if (isOpen) {
      reset({
        website: currentData.website || "",
        phone: currentData.phone || "",
        email: currentData.email || "",
      });
      setMessage(null);
      clearErrors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reset, clearErrors]);

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage(null);
    }
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage();
  };

  const onSubmit = async (data: OrgInfoFormValues) => {
    setMessage(null);

    try {
      await onConfirm(data);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message ||
          "Failed to update organization information. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset({
      website: "",
      phone: "",
      email: "",
    });
    setMessage(null);
    clearErrors();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            Edit Organization Information
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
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
            {/* Organization Information */}
            <div className="space-y-4">
              <TextField
                label="Email"
                type="email"
                fullWidth
                placeholder="Enter email address"
                disabled={loading}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
                onChange={(e) => {
                  handleInputChange();
                  register("email").onChange(e);
                }}
              />

              <TextField
                label="Website"
                fullWidth
                placeholder="Enter website URL"
                disabled={loading}
                error={!!errors.website}
                helperText={errors.website?.message}
                {...register("website")}
                onChange={(e) => {
                  handleInputChange();
                  register("website").onChange(e);
                }}
              />

              <TextField
                label="Phone"
                fullWidth
                placeholder="Enter phone number"
                disabled={loading}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                {...register("phone")}
                onChange={(e) => {
                  handleInputChange();
                  register("phone").onChange(e);
                }}
              />
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Update Organization Information"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
