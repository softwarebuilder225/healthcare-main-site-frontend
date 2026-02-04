"use client";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

// Validation schema
const addAppSchema = Yup.object({
  app_uq_name_id: Yup.string()
    .required("Unique app ID is required")
    .min(1, "Unique app ID must be at least 1 character")
    .max(50, "Unique app ID must not exceed 50 characters")
    .trim(),
  name: Yup.string()
    .required("App name is required")
    .min(1, "Name must be at least 1 character")
    .max(255, "Name must not exceed 255 characters")
    .trim(),
  description: Yup.string()
    .optional()
    .max(1000, "Description must not exceed 1000 characters")
    .trim(),
  category: Yup.array().of(Yup.string()).optional(),
  type: Yup.array().of(Yup.string()).optional(),
  vendor: Yup.string()
    .optional()
    .max(255, "Vendor name must not exceed 255 characters")
    .trim(),
  vendor_website: Yup.string()
    .optional()
    .url("Must be a valid URL")
    .max(512, "URL must not exceed 512 characters")
    .trim(),
  documentation_url: Yup.string()
    .optional()
    .url("Must be a valid URL")
    .max(512, "URL must not exceed 512 characters")
    .trim(),
  support_email: Yup.string()
    .optional()
    .email("Must be a valid email")
    .max(255, "Email must not exceed 255 characters")
    .trim(),
  support_phone: Yup.string()
    .optional()
    .max(50, "Phone must not exceed 50 characters")
    .trim(),
  version: Yup.string()
    .optional()
    .max(50, "Version must not exceed 50 characters")
    .trim(),
  is_featured: Yup.boolean().optional(),
  is_active: Yup.boolean().optional(),
  is_verified: Yup.boolean().optional(),
});

// Define the form type
type AddAppFormValues = {
  app_uq_name_id: string;
  name: string;
  description?: string;
  category: string[];
  type: string[];
  vendor?: string;
  vendor_website?: string;
  documentation_url?: string;
  support_email?: string;
  support_phone?: string;
  version?: string;
  is_featured: boolean;
  is_active: boolean;
  is_verified: boolean;
};

export interface AddNewAppFormData {
  app_uq_name_id: string;
  name: string;
  description?: string;
  category: string[];
  type: string[];
  vendor?: string;
  vendor_website?: string;
  documentation_url?: string;
  support_email?: string;
  support_phone?: string;
  version?: string;
  is_featured: boolean;
  is_active: boolean;
  is_verified: boolean;
  pricing_model: Record<string, any>;
  app_info: Record<string, any>;
  app_config: Record<string, any>;
}

export interface AddNewAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AddNewAppFormData) => Promise<void>;
  loading?: boolean;
}

export default function AddNewAppModal({
  isOpen,
  onClose,
  onSave,
  loading = false,
}: AddNewAppModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm<AddAppFormValues>({
    resolver: yupResolver(addAppSchema) as any,
    defaultValues: {
      app_uq_name_id: "",
      name: "",
      description: "",
      category: [],
      type: [],
      vendor: "",
      vendor_website: "",
      documentation_url: "",
      support_email: "",
      support_phone: "",
      version: "",
      is_featured: false,
      is_active: true,
      is_verified: false,
    },
    mode: "onChange",
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      reset({
        app_uq_name_id: "",
        name: "",
        description: "",
        category: [],
        type: [],
        vendor: "",
        vendor_website: "",
        documentation_url: "",
        support_email: "",
        support_phone: "",
        version: "",
        is_featured: false,
        is_active: true,
        is_verified: false,
      });
    }
  }, [isOpen, reset]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  const handleCancel = () => {
    if (!loading) {
      handleClose();
    }
  };

  const handleEscapeKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !loading) {
      onClose();
    }
  };

  const handleClose = () => {
    reset({
      app_uq_name_id: "",
      name: "",
      description: "",
      category: [],
      type: [],
      vendor: "",
      vendor_website: "",
      documentation_url: "",
      support_email: "",
      support_phone: "",
      version: "",
      is_featured: false,
      is_active: true,
      is_verified: false,
    });
    onClose();
  };

  const onSubmit = async (data: any) => {
    try {
      // Convert form data to the expected format
      const appFormData: AddNewAppFormData = {
        app_uq_name_id: String(data.app_uq_name_id || "").trim().toLowerCase(),
        name: data.name.trim(),
        description: data.description?.trim() || "",
        category: data.category,
        type: data.type,
        vendor: data.vendor?.trim() || "",
        vendor_website: data.vendor_website?.trim() || "",
        documentation_url: data.documentation_url?.trim() || "",
        support_email: data.support_email?.trim() || "",
        support_phone: data.support_phone?.trim() || "",
        version: data.version?.trim() || "",
        is_featured: data.is_featured,
        is_active: data.is_active,
        is_verified: data.is_verified,
        pricing_model: {},
        app_info: {},
        app_config: {},
      };

      await onSave(appFormData);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
      onKeyDown={handleEscapeKey}
      tabIndex={-1}
    >
      <div
        className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-app-modal-title"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2
            id="add-app-modal-title"
            className="text-xl font-semibold text-gray-900"
          >
            Add New App
          </h2>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* App Name - Required */}
              <div>
                <TextField
                  label="App Name"
                  id="name"
                  placeholder="Enter app name"
                  required
                  error={!!errors.name}
                  {...register("name")}
                  onChange={(e) => {
                    register("name").onChange(e);
                  }}
                />
              </div>

              {/* Unique App ID - Required */}
              <div>
                <TextField
                  label="Unique App ID"
                  id="app_uq_name_id"
                  placeholder="e.g., epic_mychart"
                  required
                  error={!!errors.app_uq_name_id}
                  {...register("app_uq_name_id")}
                  onChange={(e) => {
                    register("app_uq_name_id").onChange(e);
                  }}
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <TextField
                  label="Description"
                  id="description"
                  placeholder="Enter app description"
                  multiple
                  rows={3}
                  error={!!errors.description}
                  {...register("description")}
                  onChange={(e) => {
                    register("description").onChange(e);
                  }}
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm text-link-100 mb-2">
                  Category
                </label>
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={watch("category").map((cat) => ({
                    label: cat,
                    value: cat,
                  }))}
                  onChange={(newValues) =>
                    setValue(
                      "category",
                      (newValues || []).map((v: any) => v.value)
                    )
                  }
                  placeholder="Enter categories"
                  className="w-full"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm text-link-100 mb-2">Type</label>
                <CreatableAutocomplete
                  isMulti
                  options={[]}
                  value={watch("type").map((type) => ({
                    label: type,
                    value: type,
                  }))}
                  onChange={(newValues) =>
                    setValue(
                      "type",
                      (newValues || []).map((v: any) => v.value)
                    )
                  }
                  placeholder="Enter types"
                  className="w-full"
                />
              </div>

              {/* Vendor */}
              <div>
                <TextField
                  label="Vendor"
                  id="vendor"
                  placeholder="Enter vendor name"
                  error={!!errors.vendor}
                  {...register("vendor")}
                  onChange={(e) => {
                    register("vendor").onChange(e);
                  }}
                />
              </div>

              {/* Version */}
              <div>
                <TextField
                  label="Version"
                  id="version"
                  placeholder="Enter version"
                  error={!!errors.version}
                  {...register("version")}
                  onChange={(e) => {
                    register("version").onChange(e);
                  }}
                />
              </div>

              {/* Vendor Website */}
              <div>
                <TextField
                  label="Vendor Website"
                  id="vendor_website"
                  placeholder="Enter vendor website"
                  type="url"
                  error={!!errors.vendor_website}
                  {...register("vendor_website")}
                  onChange={(e) => {
                    register("vendor_website").onChange(e);
                  }}
                />
              </div>

              {/* Documentation URL */}
              <div>
                <TextField
                  label="Documentation URL"
                  id="documentation_url"
                  placeholder="Enter documentation url"
                  type="url"
                  error={!!errors.documentation_url}
                  {...register("documentation_url")}
                  onChange={(e) => {
                    register("documentation_url").onChange(e);
                  }}
                />
              </div>

              {/* Support Email */}
              <div>
                <TextField
                  label="Support Email"
                  id="support_email"
                  placeholder="Enter support email"
                  type="email"
                  error={!!errors.support_email}
                  {...register("support_email")}
                  onChange={(e) => {
                    register("support_email").onChange(e);
                  }}
                />
              </div>

              {/* Support Phone */}
              <div>
                <TextField
                  label="Support Phone"
                  id="support_phone"
                  placeholder="Enter support phone"
                  type="tel"
                  error={!!errors.support_phone}
                  {...register("support_phone")}
                  onChange={(e) => {
                    register("support_phone").onChange(e);
                  }}
                />
              </div>
            </div>

            {/* Status Checkboxes */}
            <div className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register("is_featured")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Featured
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register("is_active")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Active
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register("is_verified")}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Verified
                  </label>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleCancel}
            disabled={loading}
          />
          <Button
            title="Create App"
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
