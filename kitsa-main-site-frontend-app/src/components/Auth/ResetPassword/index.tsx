"use client";
import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from 'lucide-react';
import Loader from "@/components/Common/Loader";
import Logo from "@/components/Layout/Header/Logo";
import { resetPassword } from "@/app/api/auth/reset-password";
import { ResetPasswordProps } from "@/types/auth";

const ResetPassword: React.FC<ResetPasswordProps> = ({ token, email }) => {
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState(email || "");
  const [errors, setErrors] = useState({
    newPassword: false,
    confirmPassword: false,
    passwordMatch: false,
  });
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Verify token if email is not provided
  useEffect(() => {
    const verifyToken = async () => {
      if (token && !email) {
        try {
          const response = await fetch("/api/auth/verify-token", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ token }),
          });
          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || "Failed to verify token");
          }

          if (data.success && data.email) {
            setUserEmail(data.email);
          } else {
            setMessage("Invalid or expired reset token. Please request a new password reset link.");
            setMessageType('error');
          }
        } catch (error) {
          console.error("Token verification error:", error);
          setMessage("Unable to verify reset token. Please try requesting a new password reset link.");
          setMessageType('error');
        }
      }
    };

    verifyToken();
  }, [token, email]);

  // Password validation
  const validatePassword = (password: string): boolean => {
    if (!password || password.length < 8 || password.length > 128) return false;

    // Check for at least one uppercase, lowercase, and number
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return hasUppercase && hasLowercase && hasNumber;
  };

  const getPasswordErrorMessage = (): string => {
    const password = passwordData.newPassword;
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

  // Password requirements
  const hasRequiredLength = passwordData.newPassword.length >= 8;
  const passwordsMatch = passwordData.newPassword === passwordData.confirmPassword;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setPasswordData({
      ...passwordData,
      [name]: value,
    });

    // Clear errors when user types
    if (errors[name as keyof typeof errors]) {
      setErrors({
        ...errors,
        [name]: false,
        passwordMatch: name === 'confirmPassword' ?
          passwordData.newPassword === value :
          passwordsMatch
      });
    }

    // Clear any existing messages when user starts typing
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const validateForm = (): boolean => {
    const newErrors = {
      newPassword: !validatePassword(passwordData.newPassword),
      confirmPassword: !passwordData.confirmPassword,
      passwordMatch: !passwordsMatch && passwordData.confirmPassword !== "",
    };

    setErrors(newErrors);
    return (
      !newErrors.newPassword && !newErrors.confirmPassword && passwordsMatch
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    if (!validateForm()) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    if (!userEmail) {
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
        email: userEmail,
        token: token,
        new_password: passwordData.newPassword,
      });

      if (response.status === 'success') {
        setMessage(response.message || "Password reset successfully! Redirecting to sign in...");
        setMessageType('success');
        setPasswordData({ newPassword: "", confirmPassword: "" });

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
        <div className="mb-4">
          <div className="relative">
            <input
              type={showNewPassword ? "text" : "password"}
              placeholder="New password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handleChange}
              className={`w-full rounded-md border ${errors.newPassword ? "border-red-500" : "border-dark_border border-opacity-60"
                } bg-transparent px-5 py-3 pr-12 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700 transition-colors"
              aria-label={showNewPassword ? "Hide password" : "Show password"}
            >
              {showNewPassword ? (
                // Eye Slash Icon (hide password)
                <EyeOff size={20} />
              ) : (
                // Eye Icon (show password)
                <Eye size={20} />
              )}
            </button>
          </div>
          {errors.newPassword && (
            <p className="mt-1 text-sm text-red-500 text-left">
              {getPasswordErrorMessage()}
            </p>
          )}
          {/* Password requirements hint */}
          <p className="text-gray-500 text-xs mt-1">
            Password must be 8+ characters with uppercase, lowercase, special character (e.g. !@#$%), and number
          </p>
        </div>

        {/* Confirm Password Field */}
        <div className="mb-6">
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handleChange}
              className={`w-full rounded-md border ${errors.confirmPassword || errors.passwordMatch ? "border-red-500" : "border-dark_border border-opacity-60"
                } bg-transparent px-5 py-3 pr-12 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700 transition-colors"
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? (
                // Eye Slash Icon (hide password)
                <EyeOff size={20} />
              ) : (
                // Eye Icon (show password)
                <Eye size={20} />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-red-500 text-left">
              Please confirm your password
            </p>
          )}
          {errors.passwordMatch && (
            <p className="mt-1 text-sm text-red-500 text-left">
              Passwords do not match
            </p>
          )}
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
