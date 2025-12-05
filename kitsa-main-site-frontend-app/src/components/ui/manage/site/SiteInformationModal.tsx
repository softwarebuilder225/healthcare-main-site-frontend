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

// Validation schema for site information
const siteInfoSchema = Yup.object({
  website_url: Yup.string()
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

type SiteInfoFormValues = {
  website_url?: string;
  phone?: string;
  email?: string;
};

interface SiteInformationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: SiteInfoFormValues) => void;
  currentData: {
    website_url?: string;
    phone?: string;
    email?: string;
  };
  loading: boolean;
}

export default function SiteInformationModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: SiteInformationModalProps) {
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
  } = useForm<SiteInfoFormValues>({
    resolver: yupResolver(siteInfoSchema) as any,
    defaultValues: {
      website_url: "",
      phone: "",
      email: "",
    },
    mode: "onChange",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        website_url: currentData.website_url || "",
        phone: currentData.phone || "",
        email: currentData.email || "",
      });
      setMessage(null);
      clearErrors();
    }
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

  const onSubmit = async (data: SiteInfoFormValues) => {
    setMessage(null);

    try {
      await onConfirm(data);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message ||
          "Failed to update site information. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset({
      website_url: "",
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
          <h2 className="text-xl font-semibold">Edit Site Information</h2>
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
            {/* Site Information */}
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
                error={!!errors.website_url}
                helperText={errors.website_url?.message}
                {...register("website_url")}
                onChange={(e) => {
                  handleInputChange();
                  register("website_url").onChange(e);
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
            title="Update Site Information"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
