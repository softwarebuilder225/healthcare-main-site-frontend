import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { AdminAddUserForm } from "@/types/org";
import { USER_ROLE_TYPES } from "@/constants/orgs";

// Validation schema
const addUserSchema = Yup.object({
  email: Yup.string()
    .required("Email address is required")
    .email("Must be a valid email address")
    .trim(),
  role: Yup.string()
    .required("User role is required")
    .oneOf(
      USER_ROLE_TYPES.map(role => role.value),
      "Please select a valid role"
    )
});

type AddUserFormValues = Yup.InferType<typeof addUserSchema>;

export default function AddUserModal({
  isOpen,
  onClose,
  onSave
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AdminAddUserForm) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
    clearErrors,
    watch
  } = useForm<AddUserFormValues>({
    resolver: yupResolver(addUserSchema),
    defaultValues: {
      email: "",
      role: "member"
    },
    mode: "onChange" // Validate on change for better UX
  });

  // Watch email field to enable/disable submit button
  const emailValue = watch("email");

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage(null);
    }
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({
        email: "",
        role: "member"
      });
      setMessage(null);
      clearErrors();
    }
  }, [isOpen, reset, clearErrors]);

  // Auto-dismiss success messages
  useEffect(() => {
    if (message?.type === 'success') {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const onSubmit = async (data: AddUserFormValues) => {
    setLoading(true);
    setMessage(null);

    try {
      // Convert form data to the expected format
      const formData: AdminAddUserForm = {
        email: data.email.trim(),
        role: data.role
      };

      await onSave(formData);

      setMessage({
        type: 'success',
        text: 'User added to organization successfully!'
      });

      // Close modal after a brief delay to show success message
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error: any) {
      console.error('Error adding user to organization:', error);

      let errorMessage = 'Failed to add user to organization';

      if (error?.message) {
        if (error.message.toLowerCase().includes('not found')) {
          errorMessage = 'User not found. Please make sure the email address is correct and the user is registered.';
        } else if (error.message.toLowerCase().includes('already exists') || error.message.toLowerCase().includes('duplicate')) {
          errorMessage = 'This user is already a member of the organization.';
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = 'You don\'t have permission to add users to this organization.';
        } else if (error.message.toLowerCase().includes('network')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setMessage({
        type: 'error',
        text: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      email: "",
      role: "member"
    });
    setMessage(null);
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
          {message && (
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <MainCard className="p-4" border={true}>
              <div className="space-y-4">
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  placeholder="Enter user's email address"
                  required
                  disabled={loading}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  {...register("email")}
                  onChange={(e) => {
                    clearMessage();
                    register("email").onChange(e);
                  }}
                />

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.role ? 'border-red-500' : 'border-gray-300'
                      }`}
                    disabled={loading}
                    {...register("role")}
                    onChange={(e) => {
                      clearMessage();
                      register("role").onChange(e);
                    }}
                  >
                    {USER_ROLE_TYPES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  {errors.role && (
                    <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                  )}
                </div>

                <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
                  <strong>Note:</strong> The user must already be registered and have a verified email address before they can be added to the organization.
                </div>
              </div>
            </MainCard>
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
            title={loading ? "Adding User..." : "Add User"}
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !emailValue?.trim() || !isValid}
          />
        </div>
      </div>
    </div>
  );
}