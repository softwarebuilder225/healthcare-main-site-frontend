"use client";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Loader from "@/components/Common/Loader";
import Logo from "@/components/Layout/Header/Logo";

interface ResetPasswordProps {
  token?: string;
  email?: string;
}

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
    passwordMatch: false
  });

  console.log("ResetPassword component rendered with token:", token, "and email:", email);

  const router = useRouter();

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
          }
        } catch (error) {
          console.error("Token verification error:", error);
          // Handle error silently - we'll rely on form validation
        }
      }
    };

    verifyToken();
  }, [token, email]);

  // Password requirements
  const minLength = 8;
  const hasRequiredLength = passwordData.newPassword.length >= minLength;
  const passwordsMatch = passwordData.newPassword === passwordData.confirmPassword;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });

    // Clear errors when user types
    if (errors[e.target.name as keyof typeof errors]) {
      setErrors({
        ...errors,
        [e.target.name]: false,
        passwordMatch: e.target.name === 'confirmPassword' ?
          passwordData.newPassword === e.target.value :
          passwordsMatch
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors = {
      newPassword: !passwordData.newPassword || !hasRequiredLength,
      confirmPassword: !passwordData.confirmPassword,
      passwordMatch: !passwordsMatch && passwordData.confirmPassword !== ""
    };

    setErrors(newErrors);
    return !newErrors.newPassword && !newErrors.confirmPassword && passwordsMatch;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!userEmail) {
      toast.error("Email address is missing. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userEmail,
          token: token,
          new_password: passwordData.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to reset password");
      }

      if (data.success) {
        toast.success(data.message || "Password reset successfully");
        setPasswordData({ newPassword: "", confirmPassword: "" });

        // Close the reset password modal
        if (typeof window !== "undefined") {
          const closeEvent = new CustomEvent("closeResetPasswordModal");
          window.dispatchEvent(closeEvent);

          // Open the sign in modal
          const openSignInEvent = new CustomEvent("openSignInModal");
          window.dispatchEvent(openSignInEvent);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to reset password";
      toast.error(errorMessage);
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

  return (
    <>
      <div className="mb-10 text-center mx-auto inline-block">
        <Logo />
      </div>

      <h3 className="mb-5 text-center text-xl font-medium text-primary dark:text-white">
        Create New Password
      </h3>

      <p className="mb-8 text-center text-base text-secondary dark:text-body-color-dark">
        Please create a new strong password for your account.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <input
            type="password"
            placeholder="New password"
            name="newPassword"
            value={passwordData.newPassword}
            onChange={handleChange}
            className={`w-full rounded-md border ${errors.newPassword ? "border-red-500" : "border-dark_border border-opacity-60"
              } bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-dark-6 focus:border-primary focus-visible:shadow-none dark:text-white dark:focus:border-primary`}
          />
          {errors.newPassword && (
            <p className="mt-1 text-sm text-red-500 text-left">
              Password must be at least {minLength} characters
            </p>
          )}
        </div>

        <div className="mb-6">
          <input
            type="password"
            placeholder="Confirm password"
            name="confirmPassword"
            value={passwordData.confirmPassword}
            onChange={handleChange}
            className={`w-full rounded-md border ${errors.confirmPassword || errors.passwordMatch ? "border-red-500" : "border-dark_border border-opacity-60"
              } bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-dark-6 focus:border-primary focus-visible:shadow-none dark:text-white dark:focus:border-primary`}
          />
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
          className="text-brand hover:underline"
          onClick={handleBackToSignIn}
        >
          Sign In
        </button>
      </p>
    </>
  );
};

export default ResetPassword;