"use client";

import React, { useState, FormEvent, ChangeEvent } from "react";
import { Eye, EyeOff, Check, X } from 'lucide-react';
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";
import SocialSignUp from "../SocialSignUp";
import { register } from "@/app/api/auth/signup";
import { SignUpFormData, SignUpFormErrors } from "@/types/auth";

const SignUp = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [formData, setFormData] = useState<SignUpFormData>({
    name: "",
    email: "",
    password: "",
    userType: "patient",
  });
  const [errors, setErrors] = useState<SignUpFormErrors>({
    name: false,
    email: false,
    password: false,
    userType: false,
  });
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Name validation regex - matches the backend validation
  const nameRegex = /^[a-zA-ZÀ-ÿĀ-žА-я\u4e00-\u9fff\s\-'\.]+$/;

  // Password validation states
  const passwordLength = formData.password.length >= 8;
  const hasLowercase = /[a-z]/.test(formData.password);
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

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

    // Check for at least one uppercase, lowercase, and number
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return hasUppercase && hasLowercase && hasNumber;
  };

  const validateForm = (): boolean => {
    const newErrors: SignUpFormErrors = {
      name: !validateName(formData.name),
      email: !validateEmail(formData.email),
      password: !validatePassword(formData.password),
      userType: !formData.userType,
    };

    setErrors(newErrors);
    return (
      !newErrors.name &&
      !newErrors.email &&
      !newErrors.password &&
      !newErrors.userType
    );
  };

  const getNameErrorMessage = (): string => {
    const name = formData.name;
    if (!name.trim()) return "Name is required";
    if (name.length < 2) return "Name must be at least 2 characters";
    if (name.length > 50) return "Name must not exceed 50 characters";
    if (!nameRegex.test(name)) return "Name can only contain letters, spaces, hyphens, apostrophes, and periods";
    if (name.trim() !== name) return "Name cannot start or end with spaces";
    if (/\s{2,}/.test(name)) return "Name cannot contain multiple consecutive spaces";
    return "";
  };

  const getEmailErrorMessage = (): string => {
    const email = formData.email;
    if (!email.trim()) return "Email is required";
    if (email.length > 254) return "Email must not exceed 254 characters";
    return "Please enter a valid email address";
  };

  const getPasswordErrorMessage = (): string => {
    const password = formData.password;
    if (!password) return "Password is required";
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // For name field, prevent invalid characters during typing
    if (name === 'name') {
      // Allow typing but validate later
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    } else if (name === 'email') {
      // Convert email to lowercase
      setFormData((prev) => ({
        ...prev,
        [name]: value.toLowerCase(),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error for this field if it exists
    if (errors[name as keyof SignUpFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: false,
      }));
    }

    // Clear any existing messages when user starts typing
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Validate the form
    if (!validateForm()) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    setLoading(true);

    try {
      // Transform the data to match the expected backend format
      const registerFormData = {
        name: formData.name.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        userType: formData.userType,
      };

      const response = await register(registerFormData);

      if (!response.success) {
        const errorMessage = response.error || response.message || "Registration failed. Please try again.";
        setMessage(errorMessage);
        setMessageType('error');
        return;
      }

      // Success case
      setMessage(response.message || "Account created successfully! Redirecting to sign in...");
      setMessageType('success');

      // Close SignUp modal and open SignIn modal after a short delay
      setTimeout(() => {
        if (typeof window !== "undefined") {
          const event = new CustomEvent("openSignInModal", {
            detail: { closeSignUp: true },
          });
          window.dispatchEvent(event);
        }
      }, 1500);

    } catch (err) {
      // Handle specific validation errors from backend
      if (err instanceof Error) {
        let errorMessage = "Registration failed. Please try again.";

        // Handle specific error messages
        if (err.message.toLowerCase().includes('email')) {
          errorMessage = "This email address is already registered. Please use a different email or sign in.";
          setErrors(prev => ({ ...prev, email: true }));
        } else if (err.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (err.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check your information and try again.";
        } else if (err.message) {
          errorMessage = err.message;
        }

        setMessage(errorMessage);
        setMessageType('error');
      } else {
        setMessage("An unexpected error occurred. Please try again.");
        setMessageType('error');
      }
    } finally {
      setLoading(false);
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

      {/* Display message */}
      {renderMessage()}

      <form onSubmit={handleSubmit}>
        {/* Social Sign Up buttons */}
        <SocialSignUp onMessage={(msg, type) => {
          setMessage(msg);
          setMessageType(type);
        }} />

        <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border after:bg-opacity-60 after:top-3 after:right-0">
          <span className="text-body-secondary relative z-10 inline-block px-3 text-base text-[#2b303b]">
            OR
          </span>
        </span>

        {/* Name Field */}
        <div className="mb-[22px]">
          <input
            type="text"
            placeholder="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`w-full rounded-md border ${errors.name
              ? "border-red-500"
              : "border-dark_border border-opacity-60"
              } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{getNameErrorMessage()}</p>
          )}
        </div>

        {/* Email Field */}
        <div className="mb-[22px]">
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full rounded-md border ${errors.email
              ? "border-red-500"
              : "border-dark_border border-opacity-60"
              } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-[#2b303b] dark:focus:border-primary`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{getEmailErrorMessage()}</p>
          )}
        </div>

        {/* Password Field */}
        <div className="mb-[22px]">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Password Input */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full rounded-md border ${errors.password
                    ? "border-red-500"
                    : "border-dark_border border-opacity-60"
                    } border-solid bg-transparent px-5 py-3 pr-12 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{getPasswordErrorMessage()}</p>
              )}
            </div>
          </div>
          {/* Password Requirements */}
          <div className="flex flex-col w-full lg:max-w-sm">
            <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full">
              <div className="font-medium mb-3 text-[#475569] text-sm">
                Password Requirements
              </div>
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
        </div>

        {/* Submit Button */}
        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${loading ? "opacity-70 cursor-not-allowed" : ""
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