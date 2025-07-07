"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from 'lucide-react';
import SocialSignIn from "../SocialSignIn";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { useAuth } from "@/components/Contexts/AuthContext";

// Types for form data and validation
type LoginFormData = {
  email: string;
  password: string;
};

type FormValidationErrors = {
  [K in keyof LoginFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof LoginFormData]: boolean;
};

interface SigninProps {
  initialMessage?: string;
  initialMessageType?: 'success' | 'error' | 'info' | '';
  onMessageClear?: () => void;
}

const initialFormData: LoginFormData = {
  email: "",
  password: "",
};

const initialErrors: FormValidationErrors = {
  email: { error: false, message: "" },
  password: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  email: false,
  password: false,
};

const Signin: React.FC<SigninProps> = ({
  initialMessage,
  initialMessageType = '',
  onMessageClear
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { login } = useAuth();

  // Get redirect path if it exists
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    // Check for redirect parameter in URL
    const redirect = searchParams.get("redirect");
    if (redirect) {
      setRedirectPath(redirect);
    }
  }, [searchParams]);

  // Form data and validation states
  const [formData, setFormData] = useState<LoginFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [message, setMessage] = useState<string>(initialMessage || "");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>(initialMessageType || "");

  // Set initial message from props
  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
      setMessageType(initialMessageType || 'info');
    }
  }, [initialMessage, initialMessageType]);

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
      // Notify parent component that message was cleared
      if (onMessageClear) {
        onMessageClear();
      }
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    if (!email.trim()) return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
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

      case "password":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            password: { error: true, message: "Password is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            password: { error: false, message: "" },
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
    const passwordValid = Boolean(formData.password.trim());

    return emailValid && passwordValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (
    field: keyof LoginFormData,
    value: string
  ): void => {
    // Convert email to lowercase if it's the email field
    const transformedValue = field === 'email' ? value.toLowerCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    if (touched[field]) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  const loginUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = {
      email: true,
      password: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    setLoading(true);

    try {
      // Use the login function from AuthContext
      const success = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (success) {
        setMessage("Sign in successful! Redirecting...");
        setMessageType('success');

        // Redirect after a short delay
        setTimeout(() => {
          if (redirectPath) {
            // If login was successful and there's a redirect path, redirect the user
            router.push(redirectPath);
          } else {
            // Default redirect or close modal
            if (typeof window !== "undefined") {
              const event = new CustomEvent("closeSignInModal");
              window.dispatchEvent(event);
            }
          }
        }, 1000);
      } else {
        // This handles the case where login returns false instead of throwing an error
        setMessage("Invalid email or password. Please try again.");
        setMessageType('error');
        setErrors({
          email: { error: true, message: "Invalid email or password" },
          password: { error: true, message: "Invalid email or password" },
        });
      }
    } catch (err) {
      console.error("Login error:", err);

      let errorMessage = "An error occurred during sign in. Please try again.";

      if (err instanceof Error) {
        // Handle specific error messages
        if (err.message.toLowerCase().includes('invalid') ||
          err.message.toLowerCase().includes('incorrect') ||
          err.message.toLowerCase().includes('wrong')) {
          errorMessage = "Invalid email or password. Please check your credentials and try again.";
          setErrors({
            email: { error: true, message: "Invalid email or password" },
            password: { error: true, message: "Invalid email or password" },
          });
        } else if (err.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (err.message.toLowerCase().includes('account')) {
          errorMessage = "Account not found or inactive. Please check your email or sign up.";
          setErrors(prev => ({
            ...prev,
            email: { error: true, message: "Account not found" }
          }));
        } else if (err.message) {
          errorMessage = err.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle Forgot Password click
  const handleForgotPasswordClick = (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();

    // Close SignIn modal
    const closeSignInEvent = new CustomEvent("closeSignInModal");
    window.dispatchEvent(closeSignInEvent);

    // Open forgot password modal
    const openForgotPasswordEvent = new CustomEvent("openForgotPasswordModal", {
      detail: { closeSignIn: true },
    });
    window.dispatchEvent(openForgotPasswordEvent);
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

      <SocialSignIn onMessage={(msg, type) => {
        setMessage(msg);
        setMessageType(type);
      }} />

      <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border after:bg-opacity-60 after:top-3 after:right-0">
        <span className="text-body-secondary relative z-10 inline-block px-3 text-base text-black dark:text-white">
          OR
        </span>
      </span>

      <form onSubmit={loginUser}>
        {/* Email Field */}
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
          />
        </div>

        {/* Password Field with Eye Toggle */}
        <div className="mb-[22px]">
          <div className="relative">
            <CustomInput
              label="Password"
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              required
              value={formData.password}
              onChange={(value) => handleChange("password", value)}
              onBlur={() => handleBlur("password")}
              error={touched.password && errors.password.error}
              helperText={touched.password ? errors.password.message : ""}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              <div>
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </div>
            </button>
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
            {loading ? <Loader /> : "Sign In"}
          </button>
        </div>
      </form>

      <button
        onClick={handleForgotPasswordClick}
        className="mb-2 inline-block text-body text-secondary-900 hover:text-[#0057c2] dark:hover:text-[#0057c2]"
      >
        Forgot Password?
      </button>
      <p className="text-body text-secondary-900">
        Not a member yet?{" "}
        <button
          className="text-[#0057c2] hover:underline"
          onClick={() => {
            // Close SignIn modal and open SignUp modal
            if (typeof window !== "undefined") {
              const event = new CustomEvent("openSignUpModal", {
                detail: { closeSignIn: true },
              });
              window.dispatchEvent(event);
            }
          }}
        >
          Sign Up
        </button>
      </p>
    </>
  );
};

export default Signin;