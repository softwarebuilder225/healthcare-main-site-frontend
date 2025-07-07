"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Check, X } from 'lucide-react';
import Loader from "@/components/Common/Loader";
import Logo from "@/components/Layout/Header/Logo";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { resetPassword } from "@/app/api/auth/reset-password";

// Types for form data and validation
type ResetPasswordFormData = {
  newPassword: string;
  confirmPassword: string;
};

type FormValidationErrors = {
  [K in keyof ResetPasswordFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof ResetPasswordFormData]: boolean;
};

type ResetPasswordProps = {
  token?: string;
  email?: string;
};

const initialFormData: ResetPasswordFormData = {
  newPassword: "",
  confirmPassword: "",
};

const initialErrors: FormValidationErrors = {
  newPassword: { error: false, message: "" },
  confirmPassword: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  newPassword: false,
  confirmPassword: false,
};

const ResetPassword: React.FC<ResetPasswordProps> = ({ token, email }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);

  // Form data and validation states
  const [formData, setFormData] = useState<ResetPasswordFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  // Password validation states
  const passwordLength = formData.newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(formData.newPassword);
  const hasUppercase = /[A-Z]/.test(formData.newPassword);
  const hasNumber = /[0-9]/.test(formData.newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword);

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Password validation - Updated to include special character validation
  const validatePassword = (password: string): boolean => {
    if (!password || password.length < 8 || password.length > 128) return false;

    // Check for at least one uppercase, lowercase, number, and special character
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return hasUppercase && hasLowercase && hasNumber && hasSpecial;
  };

  // Validate single field
  const validateField = (
    field: keyof FormValidationErrors,
    value: string
  ): void => {
    switch (field) {
      case "newPassword":
        if (!value) {
          setErrors((prev) => ({
            ...prev,
            newPassword: { error: true, message: "New password is required" },
          }));
        } else if (value.length < 8) {
          setErrors((prev) => ({
            ...prev,
            newPassword: { error: true, message: "Password must be at least 8 characters" },
          }));
        } else if (value.length > 128) {
          setErrors((prev) => ({
            ...prev,
            newPassword: { error: true, message: "Password must not exceed 128 characters" },
          }));
        } else if (!validatePassword(value)) {
          setErrors((prev) => ({
            ...prev,
            newPassword: { error: true, message: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            newPassword: { error: false, message: "" },
          }));
        }
        break;

      case "confirmPassword":
        if (!value) {
          setErrors((prev) => ({
            ...prev,
            confirmPassword: { error: true, message: "Please confirm your password" },
          }));
        } else if (value !== formData.newPassword) {
          setErrors((prev) => ({
            ...prev,
            confirmPassword: { error: true, message: "Passwords do not match" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            confirmPassword: { error: false, message: "" },
          }));
        }
        break;
    }
  };

  // Run validation on all fields and return if form is valid
  const validateFields = (): boolean => {
    // Validate each field
    const fieldsToValidate = Object.keys(formData) as (keyof FormValidationErrors)[];

    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field]);
    });

    // Check if form is valid based on current values
    const passwordValid = validatePassword(formData.newPassword);
    const confirmPasswordValid = Boolean(formData.confirmPassword) &&
      formData.confirmPassword === formData.newPassword;

    return passwordValid && confirmPasswordValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);

    if (field === 'newPassword') {
      setIsPasswordFocused(false);
    }
  };

  // Handle input change
  const handleChange = (
    field: keyof ResetPasswordFormData,
    value: string
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear any existing messages when user starts typing
    clearMessage();

    if (touched[field]) {
      validateField(field as keyof FormValidationErrors, value);
    }

    // Also validate confirm password if new password changes and confirm password is touched
    if (field === 'newPassword' && touched.confirmPassword) {
      setTimeout(() => {
        validateField('confirmPassword', formData.confirmPassword);
      }, 0);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = {
      newPassword: true,
      confirmPassword: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    if (!email) {
      setMessage("Email address is missing. Please try requesting a new password reset link.");
      setMessageType('error');
      return;
    }

    if (!token) {
      setMessage("Reset token is missing. Please try requesting a new password reset link.");
      setMessageType('error');
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword({
        email: email,
        token: token,
        new_password: formData.newPassword,
      });

      if (response.status === 'success') {
        setMessage(response.message || "Password reset successfully! Redirecting to sign in...");
        setMessageType('success');
        setFormData({ newPassword: "", confirmPassword: "" });

        // Close the reset password modal and open sign in modal after a short delay
        setTimeout(() => {
          if (typeof window !== "undefined") {
            const closeEvent = new CustomEvent("closeResetPasswordModal");
            window.dispatchEvent(closeEvent);

            // Open the sign in modal
            const openSignInEvent = new CustomEvent("openSignInModal");
            window.dispatchEvent(openSignInEvent);
          }
        }, 1500);
      } else {
        const errorMessage = response.message || "Failed to reset password. Please try again.";
        setMessage(errorMessage);
        setMessageType('error');
      }
    } catch (error) {
      let errorMessage = "Failed to reset password. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('token')) {
          errorMessage = "Invalid or expired reset token. Please request a new password reset link.";
        } else if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('email')) {
          errorMessage = "Invalid email address. Please try requesting a new password reset link.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Handle back to sign in button
  const handleBackToSignIn = () => {
    if (typeof window !== "undefined") {
      const closeEvent = new CustomEvent("closeResetPasswordModal");
      window.dispatchEvent(closeEvent);

      const openSignInEvent = new CustomEvent("openSignInModal");
      window.dispatchEvent(openSignInEvent);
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
      <div className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]}`}>
        {message}
      </div>
    );
  };

  return (
    <>
      <div className="mb-10 text-center mx-auto inline-block">
        <Logo isClickable={false} />
      </div>

      <h3 className="mb-5 text-center text-xl font-medium text-primary dark:text-white">
        Create New Password
      </h3>

      <p className="mb-8 text-center text-base text-secondary dark:text-body-color-dark">
        Please create a new strong password for your account.
      </p>

      {/* Display message */}
      {renderMessage()}

      <form onSubmit={handleSubmit}>
        {/* New Password Field */}
        <div className="mb-6">
          <div className="relative">
            <CustomInput
              label="New Password"
              id="newPassword"
              type={showNewPassword ? "text" : "password"}
              placeholder="Enter new password"
              required
              value={formData.newPassword}
              onChange={(value) => handleChange("newPassword", value)}
              onBlur={() => handleBlur("newPassword")}
              error={touched.newPassword && errors.newPassword.error}
              maxLength={128}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className={`absolute right-3 transition-colors focus:outline-none
                ${touched.newPassword && errors.newPassword.error
                  ? "top-4 text-gray-500 hover:text-gray-700 focus:text-gray-700"
                  : "top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:text-gray-700"
                }`}
              aria-label={showNewPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showNewPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>

          {/* Password Requirements - Only show when focused or has content */}
          {(isPasswordFocused || formData.newPassword) && (
            <div className="flex flex-col w-full lg:max-w-sm mt-2">
              <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full animate-in fade-in duration-200">
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    {passwordLength ? (
                      <Check size={14} className="text-[#16C0A5] flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">At least 8 characters</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasLowercase ? (
                      <Check size={14} className="text-[#16C0A5] flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One lowercase letter</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasUppercase ? (
                      <Check size={14} className="text-[#16C0A5] flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One uppercase letter</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasNumber ? (
                      <Check size={14} className="text-[#16C0A5] flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One number</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasSpecial ? (
                      <Check size={14} className="text-[#16C0A5] flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One special character (e.g. ! @ # $ %)</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="mb-6">
          <div className="relative">
            <CustomInput
              label="Confirm Password"
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm new password"
              required
              value={formData.confirmPassword}
              onChange={(value) => handleChange("confirmPassword", value)}
              onBlur={() => handleBlur("confirmPassword")}
              error={touched.confirmPassword && errors.confirmPassword.error}
              helperText={touched.confirmPassword ? errors.confirmPassword.message : ""}
              maxLength={128}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className={`absolute right-3 transition-colors focus:outline-none
                ${touched.confirmPassword && errors.confirmPassword.error
                  ? "top-4 text-gray-500 hover:text-gray-700 focus:text-gray-700"
                  : "top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:text-gray-700"
                }`}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showConfirmPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>
        </div>

        <div className="mb-5">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
          >
            {loading ? <Loader /> : "Reset Password"}
          </button>
        </div>
      </form>

      <p className="text-center text-body text-secondary-900">
        Remember your password?{" "}
        <button
          className="text-[#0057c2] hover:underline"
          onClick={handleBackToSignIn}
        >
          Sign In
        </button>
      </p>
    </>
  );
};

export default ResetPassword;