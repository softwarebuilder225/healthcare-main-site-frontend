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

// Validation schema for secondary contact
const secondaryContactSchema = Yup.object({
  secondary_contact_name: Yup.string()
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  secondary_contact_role: Yup.string()
    .max(100, "Role must not exceed 100 characters")
    .optional(),
  secondary_contact_email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true; // Optional field, so allow empty
      return validateEmail(value);
    })
    .optional(),
  secondary_contact_phone: Yup.string()
    .max(50, "Phone must not exceed 50 characters")
    .optional(),
});

type SecondaryContactFormValues = {
  secondary_contact_name?: string;
  secondary_contact_role?: string;
  secondary_contact_email?: string;
  secondary_contact_phone?: string;
};

interface SecondaryContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: SecondaryContactFormValues) => void;
  currentData: {
    secondary_contact_info?: {
      name?: string;
      role?: string;
      email?: string;
      phone?: string;
    };
  };
  loading: boolean;
}

export default function SecondaryContactModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: SecondaryContactModalProps) {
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
  } = useForm<SecondaryContactFormValues>({
    resolver: yupResolver(secondaryContactSchema) as any,
    defaultValues: {
      secondary_contact_name: "",
      secondary_contact_role: "",
      secondary_contact_email: "",
      secondary_contact_phone: "",
    },
    mode: "onChange",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        secondary_contact_name: currentData.secondary_contact_info?.name || "",
        secondary_contact_role: currentData.secondary_contact_info?.role || "",
        secondary_contact_email:
          currentData.secondary_contact_info?.email || "",
        secondary_contact_phone:
          currentData.secondary_contact_info?.phone || "",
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

  const onSubmit = async (data: SecondaryContactFormValues) => {
    setMessage(null);

    try {
      await onConfirm(data);
    } catch (error: any) {
      setMessage({
        type: "error",
        text:
          error?.message ||
          "Failed to update secondary contact. Please try again.",
      });
    }
  };

  const handleClose = () => {
    reset({
      secondary_contact_name: "",
      secondary_contact_role: "",
      secondary_contact_email: "",
      secondary_contact_phone: "",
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
          <h2 className="text-xl font-semibold">Edit Secondary Contact</h2>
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
            {/* Secondary Contact Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Contact Person"
                  fullWidth
                  placeholder="Enter contact person"
                  disabled={loading}
                  error={!!errors.secondary_contact_name}
                  helperText={errors.secondary_contact_name?.message}
                  {...register("secondary_contact_name")}
                  onChange={(e) => {
                    handleInputChange();
                    register("secondary_contact_name").onChange(e);
                  }}
                />

                <TextField
                  label="Role"
                  fullWidth
                  placeholder="Enter role"
                  disabled={loading}
                  error={!!errors.secondary_contact_role}
                  helperText={errors.secondary_contact_role?.message}
                  {...register("secondary_contact_role")}
                  onChange={(e) => {
                    handleInputChange();
                    register("secondary_contact_role").onChange(e);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  placeholder="Enter email address"
                  disabled={loading}
                  error={!!errors.secondary_contact_email}
                  helperText={errors.secondary_contact_email?.message}
                  {...register("secondary_contact_email")}
                  onChange={(e) => {
                    handleInputChange();
                    register("secondary_contact_email").onChange(e);
                  }}
                />

                <TextField
                  label="Phone"
                  fullWidth
                  placeholder="Enter phone number"
                  disabled={loading}
                  error={!!errors.secondary_contact_phone}
                  helperText={errors.secondary_contact_phone?.message}
                  {...register("secondary_contact_phone")}
                  onChange={(e) => {
                    handleInputChange();
                    register("secondary_contact_phone").onChange(e);
                  }}
                />
              </div>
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
            title="Update Secondary Contact"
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
