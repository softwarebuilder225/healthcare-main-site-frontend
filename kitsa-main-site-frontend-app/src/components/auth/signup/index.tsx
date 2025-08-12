"use client";

import React, { useState, FormEvent } from "react";
import { Eye, EyeOff, Check, X } from "lucide-react";
import Logo from "@/components/layout/header/logo";
import Loader from "@/components/ui/Loader";
import TextField from "@/components/ui/TextField";
import { InlineMessage } from "@/components/ui/InlineMessage";
import SocialSignUp from "../SocialSignUp";
import { register } from "@/app/api/auth/signup";
import { RegisterData } from "@/types/auth";

type FormValidationErrors = {
  [K in keyof RegisterData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof RegisterData]: boolean;
};

const initialFormData: RegisterData = {
  name: "",
  email: "",
  password: "",
  userType: "patient",
};

const initialErrors: FormValidationErrors = {
  name: { error: false, message: "" },
  email: { error: false, message: "" },
  password: { error: false, message: "" },
  userType: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  name: false,
  email: false,
  password: false,
  userType: false,
};

const SignUp = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);

  // Form data and validation states
  const [formData, setFormData] = useState<RegisterData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Name validation regex - matches the backend validation
  const nameRegex = /^[a-zA-ZÀ-ÿĀ-žА-я\u4e00-\u9fff\s\-'\.]+$/;

  // Password validation states
  const passwordLength = formData.password.length >= 8;
  const hasLowercase = /[a-z]/.test(formData.password);
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

  // Validation functions
  const validateName = (name: string): boolean => {
    if (!name.trim()) return false;
    if (name.length < 2 || name.length > 50) return false;
    if (!nameRegex.test(name)) return false;
    if (name.trim() !== name) return false; // No leading/trailing spaces
    if (/\s{2,}/.test(name)) return false; // No multiple consecutive spaces
    return true;
  };

  const validateEmail = (email: string): boolean => {
    if (!email.trim()) return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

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
      case "name":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            name: { error: true, message: "Name is required" },
          }));
        } else if (value.length < 2) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must be at least 2 characters",
            },
          }));
        } else if (value.length > 50) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must not exceed 50 characters",
            },
          }));
        } else if (!nameRegex.test(value)) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message:
                "Name can only contain letters, spaces, hyphens, apostrophes, and periods",
            },
          }));
        } else if (value.trim() !== value) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name cannot start or end with spaces",
            },
          }));
        } else if (/\s{2,}/.test(value)) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name cannot contain multiple consecutive spaces",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            name: { error: false, message: "" },
          }));
        }
        break;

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

      case "password":
        if (!value) {
          setErrors((prev) => ({
            ...prev,
            password: { error: true, message: "Password is required" },
          }));
        } else if (value.length < 8) {
          setErrors((prev) => ({
            ...prev,
            password: {
              error: true,
              message: "Password must be at least 8 characters",
            },
          }));
        } else if (value.length > 128) {
          setErrors((prev) => ({
            ...prev,
            password: {
              error: true,
              message: "Password must not exceed 128 characters",
            },
          }));
        } else if (!validatePassword(value)) {
          setErrors((prev) => ({
            ...prev,
            password: {
              error: true,
              message:
                "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            password: { error: false, message: "" },
          }));
        }
        break;

      case "userType":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            userType: { error: true, message: "User type is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            userType: { error: false, message: "" },
          }));
        }
        break;
    }
  };

  // Run validation on all fields and return if form is valid
  const validateFields = (): boolean => {
    // Validate each field
    const fieldsToValidate = Object.keys(
      formData
    ) as (keyof FormValidationErrors)[];

    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field] as string);
    });

    // Check if form is valid based on current values
    const nameValid = validateName(formData.name || "");
    const emailValid = validateEmail(formData.email || "");
    const passwordValid = validatePassword(formData.password || "");
    const userTypeValid = Boolean((formData.userType || "").trim());

    return nameValid && emailValid && passwordValid && userTypeValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(
      field as keyof FormValidationErrors,
      formData[field] as string
    );

    if (field === "password") {
      setIsPasswordFocused(false);
    }
  };

  // Handle input change
  const handleChange = (field: keyof RegisterData, value: string): void => {
    // Transform email to lowercase if it's the email field
    const transformedValue = field === "email" ? value.toLowerCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    if (touched[field]) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = {
      name: true,
      email: true,
      password: true,
      userType: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the above errors and try again.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      // Transform the data to match the expected backend format
      const registerFormData = {
        name: (formData.name || "").trim(),
        email: (formData.email || "").toLowerCase().trim(),
        password: formData.password || "",
        userType: formData.userType || "patient",
      };

      const response = await register(registerFormData);

      if (!response.success) {
        const errorMessage =
          response.error ||
          response.message ||
          "Registration failed. Please try again.";
        setMessage(errorMessage);
        setMessageType("error");
        return;
      }

      // Success case
      setMessage(
        response.message ||
          "Account created successfully! Redirecting to sign in..."
      );
      setMessageType("success");

      // Close SignUp modal and open SignIn modal after a short delay
      setTimeout(() => {
        if (typeof window !== "undefined") {
          const event = new CustomEvent("openSignInModal", {
            detail: { closeSignUp: true },
          });
          window.dispatchEvent(event);
        }
      }, 3000);
    } catch (err) {
      // Handle specific validation errors from backend
      if (err instanceof Error) {
        let errorMessage = "Registration failed. Please try again.";

        // Handle specific error messages
        if (err.message.toLowerCase().includes("email")) {
          errorMessage =
            "This email address is already registered. Please use a different email or sign in.";
          setErrors((prev) => ({
            ...prev,
            email: { error: true, message: "Email already registered" },
          }));
        } else if (err.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (err.message.toLowerCase().includes("validation")) {
          errorMessage = "Please check your information and try again.";
        } else if (err.message) {
          errorMessage = err.message;
        }

        setMessage(errorMessage);
        setMessageType("error");
      } else {
        setMessage("An unexpected error occurred. Please try again.");
        setMessageType("error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-10 text-center mx-auto inline-block">
        <Logo isClickable={false} />
      </div>

      <form onSubmit={handleSubmit}>
        {/* Social Sign Up buttons */}
        <SocialSignUp
          onMessage={(msg, type) => {
            setMessage(msg);
            setMessageType(type);
          }}
        />

        <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border before:bg-opacity-60 after:top-3 after:right-0">
          <span className="text-body-secondary relative z-10 inline-block px-3 text-base text-[#2b303b]">
            OR
          </span>
        </span>

        {/* Name Field */}
        <div className="mb-[22px]">
          <TextField
            label="Full Name"
            fullWidth
            required
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            error={touched.name && errors.name?.error}
            helperText={touched.name ? errors.name?.message : ""}
            maxLength={50}
          />
        </div>

        {/* Email Field */}
        <div className="mb-[22px]">
          <TextField
            label="Email"
            fullWidth
            type="email"
            required
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            error={touched.email && errors.email?.error}
            helperText={touched.email ? errors.email?.message : ""}
            maxLength={254}
          />
        </div>

        {/* Password Field */}
        <div className="mb-[22px]">
          <div className="flex flex-col lg:flex-row gap-4 mb-2">
            {/* Password Input */}
            <div className="flex-1">
              <div className="relative">
                <TextField
                  label="Password"
                  fullWidth
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  onBlur={() => handleBlur("password")}
                  onFocus={() => setIsPasswordFocused(true)}
                  error={touched.password && errors.password?.error}
                  helperText={touched.password ? errors.password?.message : ""}
                  maxLength={128}
                  showCounter={false}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  <div className="pt-7">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Password Requirements - Only show when focused or has content */}
          {(isPasswordFocused || formData.password) && (
            <div className="flex flex-col w-full lg:max-w-sm">
              <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full animate-in fade-in duration-200">
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    {passwordLength ? (
                      <Check
                        size={14}
                        className="text-[#16C0A5] flex-shrink-0"
                      />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">At least 8 characters</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasLowercase ? (
                      <Check
                        size={14}
                        className="text-[#16C0A5] flex-shrink-0"
                      />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One lowercase letter</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasUppercase ? (
                      <Check
                        size={14}
                        className="text-[#16C0A5] flex-shrink-0"
                      />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One uppercase letter</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasNumber ? (
                      <Check
                        size={14}
                        className="text-[#16C0A5] flex-shrink-0"
                      />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">One number</span>
                  </li>
                  <li className="flex items-center gap-2">
                    {hasSpecial ? (
                      <Check
                        size={14}
                        className="text-[#16C0A5] flex-shrink-0"
                      />
                    ) : (
                      <X size={14} className="text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-xs">
                      One special character (e.g. ! @ # $ %)
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Display message */}
        {message && messageType && (
          <InlineMessage
            type={messageType}
            message={message}
            onClose={clearMessage}
          />
        )}

        {/* Submit Button - Only disabled when loading */}
        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white ${
              loading
                ? "bg-primary-400 cursor-not-allowed opacity-70"
                : "bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
            }`}
          >
            {loading ? <Loader /> : "Sign Up"}
          </button>
        </div>
      </form>

      <p className="text-body-secondary mb-4 text-mid text-base">
        By creating an account you agree with our{" "}
        <a
          href="/terms-and-conditions"
          className="text-[#0057c2] hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Terms of Service
        </a>{" "}
        and{" "}
        <a
          href="/privacy-policy"
          className="text-[#0057c2] hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
        </a>
      </p>

      <p className="text-body-secondary text-[#2b303b] text-base">
        Already have an account?{" "}
        <button
          className="text-[#0057c2] hover:underline"
          onClick={() => {
            // Close SignUp modal and open SignIn modal
            if (typeof window !== "undefined") {
              const event = new CustomEvent("openSignInModal", {
                detail: { closeSignUp: true },
              });
              window.dispatchEvent(event);
            }
          }}
        >
          Sign In
        </button>
      </p>
    </>
  );
};

export default SignUp;
