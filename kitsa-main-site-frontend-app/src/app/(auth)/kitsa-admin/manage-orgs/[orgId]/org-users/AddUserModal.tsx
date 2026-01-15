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
import { AddUserForm } from "@/types/org";
import { UserOrg } from "@/types/auth";
import { USER_ROLE_TYPES } from "@/constants/orgs";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema
const addUserSchema = Yup.object({
  name: Yup.string()
    .required("Full name is required")
    .min(2, "Full name must be at least 2 characters")
    .max(50, "Full name cannot exceed 50 characters")
    .trim(),
  email: Yup.string()
    .required("Email address is required")
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return false; // Required field, so don't allow empty
      return validateEmail(value);
    })
    .trim(),
  role: Yup.string()
    .required("User role is required")
    .oneOf(
      USER_ROLE_TYPES.map((role) => role.value),
      "Please select a valid role"
    ),
});

type AddUserFormValues = Yup.InferType<typeof addUserSchema>;

export default function AddUserModal({
  isOpen,
  onClose,
  activeOrganization,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  activeOrganization: UserOrg;
  onSave: (data: AddUserForm) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
    clearErrors,
    watch,
  } = useForm<AddUserFormValues>({
    resolver: yupResolver(addUserSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "",
    },
    mode: "onChange", // Validate on change for better UX
  });

  const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);

  // Watch all form values for validation
  const formValues = watch();

  // Custom validation function to check if form is valid
  const isFormValid = () => {
    return (
      formValues.email?.trim() &&
      formValues.role &&
      validateEmail(formValues.email.trim()) &&
      Object.keys(errors).length === 0
    );
  };

  useEffect(() => {
    if (activeOrganization?.org_uq_id === "kitsa") {
      if (["admin", "superadmin"].includes(activeOrganization.role)) {
        setRoles(
          USER_ROLE_TYPES.filter((role) => role.value !== "superadmin")
        );
      } else {
        setRoles([]);
      }
    } else {
      if (activeOrganization.role === "superadmin") {
        setRoles(USER_ROLE_TYPES);
      } else if (activeOrganization.role === "admin") {
        setRoles(
          USER_ROLE_TYPES.filter((role) => role.value !== "superadmin")
        );
      } else {
        setRoles([]);
      }
    }
  }, [activeOrganization]);

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Handle input changes to clear messages
  const handleInputChange = () => {
    clearMessage(); // Clear any existing messages when user starts typing
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        name: "",
        email: "",
        role: "",
      });
      clearMessage();
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  const onSubmit = async (data: AddUserFormValues) => {
    // Clear any existing messages
    setMessage("");
    setMessageType("");
    setLoading(true);

    try {
      // Convert form data to the expected format
      const formData: AddUserForm = {
        name: data.name.trim(),
        email: data.email.trim(),
        role: data.role,
      };

      await onSave(formData);

      setMessage("User added to organization successfully!");
      setMessageType("success");

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        handleClose();
      }, 3000);
    } catch (error: any) {
      console.error("Error adding user to organization:", error);

      let errorMessage =
        error?.message ||
        "Failed to add user to organization. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      name: "",
      email: "",
      role: "",
    });
    clearMessage();
    clearErrors();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add User to Organization</h2>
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
          {message && messageType && (
            <InlineMessage
              type={messageType}
              message={message}
              onClose={clearMessage}
            />
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <MainCard className="px-4 py-8" border={true}>
              <div className="space-y-4">
                <TextField
                  label="Full Name"
                  fullWidth
                  required
                  showCounter={true}
                  minLength={2}
                  maxLength={50}
                  placeholder="Enter user's full name"
                  disabled={loading}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  {...register("name")}
                  onChange={(e) => {
                    handleInputChange();
                    register("name").onChange(e);
                  }}
                />

                <TextField
                  label="Email Address"
                  type="email"
                  showCounter={true}
                  maxLength={250}
                  fullWidth
                  placeholder="Enter user's email address"
                  required
                  disabled={loading}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  {...register("email")}
                  onChange={(e) => {
                    handleInputChange();
                    register("email").onChange(e);
                  }}
                />

                <div className="space-y-2">
                  <label className="block text-sm font-normal text-[#595959]">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={`w-full px-2 py-[9px] text-sm border rounded-[10px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:border-2 disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.role ? "border-red-500" : "border-[#d1d5db]"
                      }`}
                    disabled={loading}
                    {...register("role")}
                    onChange={(e) => {
                      handleInputChange();
                      register("role").onChange(e);
                    }}
                    style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
                  >
                    <option value="" disabled>Select a role</option>
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  {errors.role && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.role.message}
                    </p>
                  )}
                </div>

                <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-[10px]">
                  <strong>Note:</strong> Only superadmin or admin can add a
                  user to an organization.
                </div>
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t z-0">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title="Add User"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isFormValid()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
