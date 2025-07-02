"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { changePassword } from "@/app/api/user/password";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/Contexts/AuthContext";

export default function AccountSecurityPage() {
  const { token } = useAuth();

  // State for password form fields
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // State for validation errors
  const [errors, setErrors] = useState({
    confirmPassword: false,
  });

  // State for loading during API call
  const [isLoading, setIsLoading] = useState(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Password validation functions
  const validatePassword = (password: string): boolean => {
    if (!password || password.length < 8 || password.length > 128) return false;

    // Check for at least one uppercase, lowercase, and number
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return hasUppercase && hasLowercase && hasNumber;
  };

  const getPasswordErrorMessage = (): string => {
    const password = passwordForm.newPassword;
    if (!password) return "New password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (password.length > 128) return "Password must not exceed 128 characters";

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasUppercase || !hasLowercase || !hasNumber) {
      return "Password must contain at least one uppercase letter, one lowercase letter, and one number";
    }

    return "";
  };

  // Handle form input changes
  const handleInputChange = (name: string, value: string) => {
    clearMessage(); // Clear messages when user starts typing

    setPasswordForm({
      ...passwordForm,
      [name]: value,
    });

    // Clear errors when typing new values
    if (name === "confirmPassword" || name === "newPassword") {
      setErrors({
        ...errors,
        confirmPassword: false,
      });
    }
  };

  // Handle password form submission
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear any existing messages
    clearMessage();

    // Validate required fields
    if (!passwordForm.currentPassword) {
      setMessage("Current password is required.");
      setMessageType('error');
      return;
    }

    if (!passwordForm.newPassword) {
      setMessage("New password is required.");
      setMessageType('error');
      return;
    }

    if (!passwordForm.confirmPassword) {
      setMessage("Please confirm your new password.");
      setMessageType('error');
      return;
    }

    // Validate new password strength
    if (!validatePassword(passwordForm.newPassword)) {
      setMessage(getPasswordErrorMessage());
      setMessageType('error');
      return;
    }

    // Validate passwords match
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrors({
        ...errors,
        confirmPassword: true,
      });
      setMessage("New passwords do not match. Please try again.");
      setMessageType('error');
      return;
    }

    // Check if new password is same as current password
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setMessage("New password must be different from your current password.");
      setMessageType('error');
      return;
    }

    try {
      setIsLoading(true);

      if (!token) {
        setMessage("Authentication token not found. Please sign in again.");
        setMessageType('error');
        return;
      }

      const response = await changePassword({
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword,
      });

      // Reset form after successful password change
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      // Clear any validation errors
      setErrors({
        confirmPassword: false,
      });

      setMessage(response?.message || "Password changed successfully!");
      setMessageType('success');

      // Clear success message after 3 seconds
      setTimeout(() => {
        clearMessage();
      }, 3000);

      return true;
    } catch (error) {
      console.error("Password change error:", error);

      let errorMessage = "Failed to change password. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('current password')) {
          errorMessage = "Current password is incorrect. Please try again.";
        } else if (error.message.toLowerCase().includes('invalid')) {
          errorMessage = "Invalid password format. Please check your password requirements.";
        } else if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('token') || error.message.toLowerCase().includes('unauthorized')) {
          errorMessage = "Session expired. Please sign in again.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
      return false;
    } finally {
      setIsLoading(false);
    }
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
      <div className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]}`}>
        {message}
      </div>
    );
  };

  return (
    <RequireAuth>
      <div className="min-h-screen">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-screen-lg px-6">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-label font-medium text-secondary-800 hover:text-[#0057c2]"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-label font-medium text-secondary-800">
              Security
            </span>
          </nav>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-h4 font-semibold text-secondary-900">
              Security
            </h4>
          </div>
        </div>

        <div className="container mx-auto max-w-screen-lg px-6 pb-10">
          {/* Display message */}
          {renderMessage()}

          {/* Password Change Card */}
          <div className="bg-white rounded-lg shadow-md ring-1 ring-gray-200 p-6 max-w-md">
            <h2 className="text-body-lg font-medium text-secondary-900 mb-6">
              Change Password
            </h2>
            <form onSubmit={handleSaveChanges}>
              <div className="mb-4">
                <CustomInput
                  label="Current Password"
                  id="currentPassword"
                  type="password"
                  placeholder="Enter your current password"
                  value={passwordForm.currentPassword}
                  onChange={(value) =>
                    handleInputChange("currentPassword", value)
                  }
                  required
                />
              </div>

              <div className="mb-4">
                <CustomInput
                  label="New Password"
                  id="newPassword"
                  type="password"
                  placeholder="Enter your new password"
                  value={passwordForm.newPassword}
                  onChange={(value) => handleInputChange("newPassword", value)}
                  required
                />
                <p className="text-gray-500 text-xs mt-1">
                  Password must be 8+ characters with uppercase, lowercase, and number
                </p>
              </div>

              <div className="mb-6">
                <CustomInput
                  label="Confirm New Password"
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your new password"
                  value={passwordForm.confirmPassword}
                  onChange={(value) =>
                    handleInputChange("confirmPassword", value)
                  }
                  error={errors.confirmPassword}
                  helperText={
                    errors.confirmPassword ? "Passwords do not match" : ""
                  }
                  required
                />
              </div>

              <div className="flex justify-end">
                <CustomButton
                  name="Save Changes"
                  type="submit"
                  onClick={() => {}}
                  loading={isLoading}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}