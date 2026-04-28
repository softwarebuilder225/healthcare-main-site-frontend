import React, { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { useForm, Controller } from "react-hook-form";
import Select from "@/components/ui/Select";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { AddUserForm } from "@/types/org";
import { UserOrg } from "@/types/auth";
import { USER_ROLE_TYPES } from "@/constants";
import { validateEmail } from "@/utils";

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
    control,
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add User to Organization"
      size="md"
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
            title="Add User"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !isFormValid()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      {/* Message display */}
      {message && messageType && (
        <InlineMessage
          type={messageType}
          message={message}
          onClose={clearMessage}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            <label className="block text-sm font-normal text-muted-foreground">
              Role <span className="text-red-500">*</span>
            </label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <Select
                  inputId="role"
                  options={roles}
                  value={roles.find((r) => r.value === field.value) ?? null}
                  onChange={(option) => {
                    field.onChange(option ? (option as { value: string }).value : "");
                    handleInputChange();
                  }}
                  onBlur={field.onBlur}
                  isDisabled={loading}
                  placeholder="Select a role"
                  styles={{
                    control: (provided: any, state: any) => ({
                      ...provided,
                      borderRadius: "10px",
                      borderWidth: "1px",
                      borderColor: errors.role
                        ? "#ef4444"
                        : state.isFocused
                          ? "#3b82f6"
                          : "#d1d5db",
                      boxShadow: state.isFocused
                        ? "0 0 0 1px #3b82f6"
                        : "0 1px 2px 0 rgba(0,0,0,0.05)",
                      fontSize: "14px",
                      "&:hover": {
                        borderColor: errors.role ? "#ef4444" : "#d1d5db",
                      },
                    }),
                    singleValue: (provided: any) => ({
                      ...provided,
                      color: "#111111",
                      fontSize: "14px",
                    }),
                    placeholder: (provided: any) => ({
                      ...provided,
                      color: "#9ca3af",
                      fontSize: "14px",
                    }),
                    input: (provided: any) => ({
                      ...provided,
                      fontSize: "14px",
                    }),
                  }}
                />
              )}
            />
            {errors.role && (
              <p className="mt-1 text-sm text-red-600">
                {errors.role.message}
              </p>
            )}
          </div>

          <div className="text-sm text-muted-foreground bg-primary/5 p-3 rounded-[10px]">
            <strong>Note:</strong> Only superadmin or admin can add a
            user to an organization.
          </div>
        </div>
      </form>
    </Modal>
  );
}
