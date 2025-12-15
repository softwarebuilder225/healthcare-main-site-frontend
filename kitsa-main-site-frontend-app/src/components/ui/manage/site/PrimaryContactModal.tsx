import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

import { validateEmail } from "@/utils";

// Validation schema for primary contact
const primaryContactSchema = Yup.object({
  primary_contact_name: Yup.string()
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  primary_contact_role: Yup.string()
    .max(100, "Role must not exceed 100 characters")
    .optional(),
  primary_contact_email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true; // Optional field, so allow empty
      return validateEmail(value);
    })
    .optional(),
  primary_contact_phone: Yup.string()
    .max(50, "Phone must not exceed 50 characters")
    .optional(),
});

type PrimaryContactFormValues = {
  primary_contact_name?: string;
  primary_contact_role?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
};

interface PrimaryContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: PrimaryContactFormValues) => void;
  currentData: {
    primary_contact_info?: {
      name?: string;
      role?: string;
      email?: string;
      phone?: string;
    };
  };
  loading: boolean;
}

export default function PrimaryContactModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: PrimaryContactModalProps) {
  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<PrimaryContactFormValues>({
    resolver: yupResolver(primaryContactSchema) as any,
    defaultValues: {
      primary_contact_name: "",
      primary_contact_role: "",
      primary_contact_email: "",
      primary_contact_phone: "",
    },
    mode: "onChange",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        primary_contact_name: currentData.primary_contact_info?.name || "",
        primary_contact_role: currentData.primary_contact_info?.role || "",
        primary_contact_email: currentData.primary_contact_info?.email || "",
        primary_contact_phone: currentData.primary_contact_info?.phone || "",
      });
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: PrimaryContactFormValues) => {
    await onConfirm(data);
  };

  const handleClose = () => {
    reset({
      primary_contact_name: "",
      primary_contact_role: "",
      primary_contact_email: "",
      primary_contact_phone: "",
    });
    clearErrors();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Primary Contact</h2>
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
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Primary Contact Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Contact Person"
                  fullWidth
                  placeholder="Enter contact person"
                  disabled={loading}
                  error={!!errors.primary_contact_name}
                  helperText={errors.primary_contact_name?.message}
                  {...register("primary_contact_name")}
                  onChange={(e) => {
                    register("primary_contact_name").onChange(e);
                  }}
                />

                <TextField
                  label="Role"
                  fullWidth
                  placeholder="Enter role"
                  disabled={loading}
                  error={!!errors.primary_contact_role}
                  helperText={errors.primary_contact_role?.message}
                  {...register("primary_contact_role")}
                  onChange={(e) => {
                    register("primary_contact_role").onChange(e);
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
                  error={!!errors.primary_contact_email}
                  helperText={errors.primary_contact_email?.message}
                  {...register("primary_contact_email")}
                  onChange={(e) => {
                    register("primary_contact_email").onChange(e);
                  }}
                />

                <TextField
                  label="Phone"
                  fullWidth
                  placeholder="Enter phone number"
                  disabled={loading}
                  error={!!errors.primary_contact_phone}
                  helperText={errors.primary_contact_phone?.message}
                  {...register("primary_contact_phone")}
                  onChange={(e) => {
                    register("primary_contact_phone").onChange(e);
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
            title="Save"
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
