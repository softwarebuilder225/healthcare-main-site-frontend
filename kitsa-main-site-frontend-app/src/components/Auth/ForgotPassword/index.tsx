"use client";

import React, { useState, FormEvent } from "react";
import Loader from "@/components/Common/Loader";
import Logo from "@/components/Layout/Header/Logo";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { forgotPassword } from "@/app/api/auth/forgot-password";
import { validateEmail } from "@/utils/validateEmail"; // Ensure this utility is available

// Types for form data and validation
type ForgotPasswordFormData = {
  email: string;
};

type FormValidationErrors = {
  [K in keyof ForgotPasswordFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof ForgotPasswordFormData]: boolean;
};

const initialFormData: ForgotPasswordFormData = {
  email: "",
};

const initialErrors: FormValidationErrors = {
  email: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  email: false,
};

const ForgotPassword: React.FC = () => {
  const [loader, setLoader] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Form data and validation states
  const [formData, setFormData] = useState<ForgotPasswordFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Validate single field
  const validateField = (
    field: keyof FormValidationErrors,
    value: string
  ): void => {
    switch (field) {
      case "email":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            email: { error: true, message: "Email is required" },
          }));
        } else if (value.length > 254) {
          setErrors((prev) => ({
            ...prev,
            email: {
              error: true,
              message: "Email must not exceed 254 characters",
            },
          }));
        } else if (!validateEmail(value)) {
          setErrors((prev) => ({
            ...prev,
            email: {
              error: true,
              message: "Please enter a valid email address",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            email: { error: false, message: "" },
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
    const emailValid = Boolean(formData.email.trim()) &&
      formData.email.length <= 254 &&
      validateEmail(formData.email);

    return emailValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (
    field: keyof ForgotPasswordFormData,
    value: string
  ): void => {
    // Convert email to lowercase
    const transformedValue = field === 'email' ? value.toLowerCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    if (touched[field]) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = {
      email: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    setLoader(true);

    try {
      const response = await forgotPassword({ email: formData.email.trim() });

      if (!response.success) {
        throw new Error(response.error || "Failed to send reset password link");
      }

      if (response.success && response.token) {
        setMessage(
          response.message || "Password reset link has been sent to your email"
        );
        setMessageType("success");

        // Close the forgot password modal
        if (typeof window !== "undefined") {
          const closeEvent = new CustomEvent("closeForgotPasswordModal");
          window.dispatchEvent(closeEvent);

          // Open the reset password modal with the token
          const openResetEvent = new CustomEvent("openResetPasswordModal", {
            detail: {
              token: response.token,
              email: formData.email,
            },
          });
          window.dispatchEvent(openResetEvent);
        }
      } else {
        setMessage(response.message || "Failed to send reset password link");
        setMessageType("info");
      }
    } catch (error) {
      let errorMessage = "Failed to send reset password link. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('email')) {
          errorMessage = "Email address not found. Please check your email or sign up.";
          setErrors(prev => ({
            ...prev,
            email: { error: true, message: "Email not found" }
          }));
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoader(false);
    }
  };

  // Handle back to sign in
  const handleBackToSignIn = (): void => {
    if (typeof window !== "undefined") {
      const event = new CustomEvent("openSignInModal", {
        detail: { closeForgotPassword: true },
      });
      window.dispatchEvent(event);
    }
  };

  // Render message
  const renderMessage = () => {
    if (!message) return null;

    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-blue-50 border-blue-200 text-blue-800",
      "": "", // Add empty string case
    };

    return (
      <div
        className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]}`}
      >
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
        Reset Your Password
      </h3>

      <p className="mb-8 text-center text-base text-secondary dark:text-body-color-dark">
        Enter your email address and we'll send you a link to reset your
        password.
      </p>

      {/* Display message */}
      {renderMessage()}

      <form onSubmit={handleSubmit}>
        <div className="mb-[22px]">
          <CustomInput
            label="Email"
            id="email"
            type="email"
            placeholder="Enter your email"
            required
            value={formData.email}
            onChange={(value) => handleChange("email", value)}
            onBlur={() => handleBlur("email")}
            error={touched.email && errors.email.error}
            helperText={touched.email ? errors.email.message : ""}
            maxLength={254}
          />
        </div>
        <div className="mb-5">
          <button
            type="submit"
            disabled={loader}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${loader ? "opacity-70 cursor-not-allowed" : ""
              }`}
          >
            {loader ? <Loader /> : "Continue"}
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

export default ForgotPassword;