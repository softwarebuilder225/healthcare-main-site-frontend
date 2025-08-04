import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { CloseOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import Select from "@/components/ui/Select";
import { OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return true; // Optional field
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Phone validation function
const validatePhone = (phone: string): boolean => {
  if (!phone) return true; // Optional field
  return /^(\+)?\d{1,17}$/.test(phone);
};

// Validation schema
const addOrgSchema = Yup.object({
  name: Yup.string()
    .required("Organization name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters")
    .trim(),
  org_type: Yup.string().required("Organization type is required").trim(),
  email: Yup.string()
    .required("Email is required")
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value || value.trim() === "") return true; // Allow empty string
      return validateEmail(value);
    })
    .trim(),
  phone: Yup.string()
    .required("Phone Number is required")
    .test(
      "phone-format",
      "Phone must start with optional + and contain 1-17 digits",
      function (value) {
        if (!value || value.trim() === "") return true; // Allow empty string
        return validatePhone(value);
      }
    )
    .trim(),
});

// Define the form type
type AddOrgFormValues = {
  name: string;
  email: string;
  phone: string;
  org_type: string;
};

// Add Organization Modal Component
export default function AddOrgModal({
  isOpen,
  onClose,
  onSave,
  prefilledData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: OrganizationFormData) => Promise<void>;
  prefilledData?: any;
}) {
  const [loading, setLoading] = useState(false);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm<AddOrgFormValues>({
    resolver: yupResolver(addOrgSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      org_type: "",
    },
    mode: "onChange", // Validate on change for better UX
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      reset({
        name: "",
        email: prefilledData?.contact_email || "",
        phone: prefilledData?.contact_phone || "",
        org_type: "",
      });
    }
  }, [isOpen, reset, prefilledData]);

  const onSubmit = async (data: AddOrgFormValues) => {
    setLoading(true);

    try {
      // Convert form data to the expected format
      const organizationFormData: OrganizationFormData = {
        name: data.name.trim(),
        website: "",
        phone: (data.phone || "").trim(),
        email: (data.email || "").trim(),
        description: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "",
        org_type: data.org_type.trim(),
        user_id: "",
        org_uq_id: "",
      };

      await onSave(organizationFormData);

      showSuccessToast("Organization created successfully!");

      setTimeout(() => {
        handleClose();
      }, 3000);
    } catch (error: any) {
      showErrorToast(
        error.message || "Failed to create organization. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      name: "",
      email: "",
      phone: "",
      org_type: "",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-lg max-w-2xl w-full overflow-hidden relative"
        style={{ zIndex: 51 }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add New Organization</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div
          className="p-6 overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <TextField
                  label="Organization Name"
                  id="name"
                  placeholder="Enter organization name"
                  required
                  error={!!errors.name}
                  {...register("name")}
                  onChange={(e) => {
                    register("name").onChange(e);
                  }}
                />
              </div>

              <div>
                <div className="flex mb-1">
                  <label className="block text-sm text-link-100">
                    Organization Type
                  </label>
                  <span className="text-red-600 ml-1" aria-label="required">
                    *
                  </span>
                </div>
                <Select
                  placeholder="Select Type"
                  isDisabled={loading}
                  options={ORGANIZATION_TYPES.filter(
                    (type) => type.value !== "kitsa"
                  ).map((type) => ({
                    value: type.value,
                    label: type.label,
                  }))}
                  value={
                    ORGANIZATION_TYPES.filter((type) => type.value !== "kitsa")
                      .map((type) => ({
                        value: type.value,
                        label: type.label,
                      }))
                      .find((option) => option.value === watch("org_type")) ||
                    null
                  }
                  onChange={(selectedOption: any) => {
                    setValue("org_type", selectedOption?.value || "");
                  }}
                  styles={{
                    control: (provided: any, state: any) => ({
                      ...provided,
                      minHeight: "39px",
                      borderRadius: "12px",
                      borderColor: errors.org_type ? "#ef4444" : "#d1d5db",
                      "&:hover": {
                        borderColor: errors.org_type ? "#ef4444" : "#9ca3af",
                      },
                    }),
                    placeholder: (provided: any) => ({
                      ...provided,
                      color: "#8b7355",
                      fontSize: "14px",
                    }),
                    singleValue: (provided) => ({
                      ...provided,
                      color: "#212121",
                      fontWeight: 500,
                      fontSize: "14px",
                    }),
                    option: (provided: any, state: any) => ({
                      ...provided,
                      color: "#212121",
                      fontWeight: 500,
                      fontSize: "14px",
                    }),
                  }}
                />
              </div>

              <TextField
                label="Phone"
                id="phone"
                placeholder="Enter phone number"
                type="tel"
                error={!!errors.phone}
                {...register("phone")}
                onChange={(e) => {
                  register("phone").onChange(e);
                }}
                required
              />

              <TextField
                label="Email"
                id="email"
                placeholder="contact@organization.com"
                type="email"
                error={!!errors.email}
                {...register("email")}
                onChange={(e) => {
                  register("email").onChange(e);
                }}
                required
              />
            </div>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Add"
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
