import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CloseOutlined } from "@ant-design/icons";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

import { validateEmail } from "@/utils";

const keyContactSchema = Yup.object({
  primary_contact_name: Yup.string()
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  primary_contact_role: Yup.string()
    .max(100, "Role must not exceed 100 characters")
    .optional(),
  primary_contact_email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true;
      return validateEmail(value);
    })
    .optional(),
  primary_contact_phone: Yup.string()
    .max(50, "Phone must not exceed 50 characters")
    .optional(),
  secondary_contact_name: Yup.string()
    .max(100, "Name must not exceed 100 characters")
    .optional(),
  secondary_contact_role: Yup.string()
    .max(100, "Role must not exceed 100 characters")
    .optional(),
  secondary_contact_email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true;
      return validateEmail(value);
    })
    .optional(),
  secondary_contact_phone: Yup.string()
    .max(50, "Phone must not exceed 50 characters")
    .optional(),
});

type KeyContactFormValues = {
  primary_contact_name?: string;
  primary_contact_role?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
  secondary_contact_name?: string;
  secondary_contact_role?: string;
  secondary_contact_email?: string;
  secondary_contact_phone?: string;
};

interface KeyContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    primary?: KeyContactFormValues;
    secondary?: KeyContactFormValues;
  }) => Promise<void>;
  currentData: {
    primary_contact_info?: {
      name?: string;
      role?: string;
      email?: string;
      phone?: string;
    };
    secondary_contact_info?: {
      name?: string;
      role?: string;
      email?: string;
      phone?: string;
    };
  };
  loading: boolean;
}

export default function KeyContactModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading,
}: KeyContactModalProps) {
  const prevIsOpenRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
  } = useForm<KeyContactFormValues>({
    resolver: yupResolver(keyContactSchema) as any,
    defaultValues: {
      primary_contact_name: "",
      primary_contact_role: "",
      primary_contact_email: "",
      primary_contact_phone: "",
      secondary_contact_name: "",
      secondary_contact_role: "",
      secondary_contact_email: "",
      secondary_contact_phone: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      reset({
        primary_contact_name: currentData.primary_contact_info?.name || "",
        primary_contact_role: currentData.primary_contact_info?.role || "",
        primary_contact_email: currentData.primary_contact_info?.email || "",
        primary_contact_phone: currentData.primary_contact_info?.phone || "",
        secondary_contact_name: currentData.secondary_contact_info?.name || "",
        secondary_contact_role: currentData.secondary_contact_info?.role || "",
        secondary_contact_email:
          currentData.secondary_contact_info?.email || "",
        secondary_contact_phone:
          currentData.secondary_contact_info?.phone || "",
      });
      clearErrors();
    }

    prevIsOpenRef.current = isOpen;
  }, [isOpen, reset, clearErrors, currentData]);

  const onSubmit = async (data: KeyContactFormValues) => {
    const updates: {
      primary?: KeyContactFormValues;
      secondary?: KeyContactFormValues;
    } = {};

    const primaryChanged =
      data.primary_contact_name !== currentData.primary_contact_info?.name ||
      data.primary_contact_role !== currentData.primary_contact_info?.role ||
      data.primary_contact_email !== currentData.primary_contact_info?.email ||
      data.primary_contact_phone !== currentData.primary_contact_info?.phone;

    if (primaryChanged) {
      updates.primary = {
        primary_contact_name: data.primary_contact_name?.trim() || "",
        primary_contact_role: data.primary_contact_role?.trim() || "",
        primary_contact_email: data.primary_contact_email?.trim() || "",
        primary_contact_phone: data.primary_contact_phone?.trim() || "",
      };
    }

    const secondaryChanged =
      data.secondary_contact_name !==
        currentData.secondary_contact_info?.name ||
      data.secondary_contact_role !==
        currentData.secondary_contact_info?.role ||
      data.secondary_contact_email !==
        currentData.secondary_contact_info?.email ||
      data.secondary_contact_phone !==
        currentData.secondary_contact_info?.phone;

    if (secondaryChanged) {
      updates.secondary = {
        secondary_contact_name: data.secondary_contact_name?.trim() || "",
        secondary_contact_role: data.secondary_contact_role?.trim() || "",
        secondary_contact_email: data.secondary_contact_email?.trim() || "",
        secondary_contact_phone: data.secondary_contact_phone?.trim() || "",
      };
    }

    await onConfirm(updates);
  };

  const handleClose = () => {
    reset({
      primary_contact_name: "",
      primary_contact_role: "",
      primary_contact_email: "",
      primary_contact_phone: "",
      secondary_contact_name: "",
      secondary_contact_role: "",
      secondary_contact_email: "",
      secondary_contact_phone: "",
    });
    clearErrors();
    prevIsOpenRef.current = false;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">Key Contacts</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Primary Contact
              </h3>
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

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Secondary Contact
              </h3>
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
                    register("secondary_contact_phone").onChange(e);
                  }}
                />
              </div>
            </div>
          </form>
        </div>

        <div className="flex justify-end gap-3 p-4 border-t sticky bottom-0 bg-white">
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
            disabled={loading || !isDirty}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
