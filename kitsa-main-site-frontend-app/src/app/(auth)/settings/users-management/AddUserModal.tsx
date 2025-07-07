import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { AdminAddUserForm } from "@/types/org";
import { USER_ROLE_TYPES } from "@/constants/orgs";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema
const addUserSchema = Yup.object({
  email: Yup.string()
    .required("Email address is required")
    .test('email-format', 'Must be a valid email address', function (value) {
      if (!value) return false; // Required field, so don't allow empty
      return validateEmail(value);
    })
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
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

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
        email: "",
        role: "member"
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
      const formData: AdminAddUserForm = {
        email: data.email.trim(),
        role: data.role
      };

      await onSave(formData);

      setMessage('User added to organization successfully!');
      setMessageType('success');

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        handleClose();
      }, 3000);
    } catch (error: any) {
      console.error('Error adding user to organization:', error);

      let errorMessage = 'Failed to add user to organization. Please try again.';

      if (error?.message) {
        if (error.message.toLowerCase().includes('not found')) {
          errorMessage = 'User not found. Please make sure the email address is correct and the user is registered.';
        } else if (error.message.toLowerCase().includes('already exists') || error.message.toLowerCase().includes('duplicate')) {
          errorMessage = 'This user is already a member of the organization.';
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = 'You don\'t have permission to add users to this organization.';
        } else if (error.message.toLowerCase().includes('network')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.toLowerCase().includes('validation')) {
          errorMessage = 'Please check your information and try again.';
        } else {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset({
      email: "",
      role: "member"
    });
    clearMessage();
    clearErrors();
    onClose();
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "" // Add empty string case
    };

    return (
      <div className={`mb-4 sm:mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-8">
          {message}
        </div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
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
          {renderMessage()}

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
                    handleInputChange();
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
                      handleInputChange();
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
            title="Add User"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading || !emailValue?.trim() || !isValid}
            endIcon={
              loading ? (
                <Spin size="small" color="white" />
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}