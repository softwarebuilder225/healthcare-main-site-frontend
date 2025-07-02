"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from 'lucide-react';
import SocialSignIn from "../SocialSignIn";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";
import { useAuth } from "@/components/Contexts/AuthContext";
import { LoginData, LoginErrors } from "@/types/auth";

const Signin: React.FC = () => {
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

  const [loginData, setLoginData] = useState<LoginData>({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errors, setErrors] = useState<LoginErrors>({
    email: false,
    password: false,
  });
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  const validateEmail = (email: string): boolean => {
    if (!email.trim()) return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

  const validateForm = (): boolean => {
    const newErrors: LoginErrors = {
      email: !validateEmail(loginData.email),
      password: !loginData.password.trim(),
    };

    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const getEmailErrorMessage = (): string => {
    const email = loginData.email;
    if (!email.trim()) return "Email is required";
    if (email.length > 254) return "Email must not exceed 254 characters";
    return "Please enter a valid email address";
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === 'email') {
      // Convert email to lowercase
      setLoginData((prev) => ({
        ...prev,
        [name]: value.toLowerCase(),
      }));
    } else {
      setLoginData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error for this field if it exists
    if (errors[name as keyof LoginErrors]) {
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

  const loginUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Validate the form first
    if (!validateForm()) {
      setMessage("Please correct the errors below and try again.");
      setMessageType('error');
      return;
    }

    setLoading(true);

    try {
      // Use the login function from AuthContext
      const success = await login({
        email: loginData.email.trim(),
        password: loginData.password,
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
          email: true,
          password: true,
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
            email: true,
            password: true,
          });
        } else if (err.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (err.message.toLowerCase().includes('account')) {
          errorMessage = "Account not found or inactive. Please check your email or sign up.";
          setErrors(prev => ({ ...prev, email: true }));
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
        <Logo />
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
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={loginData.email}
            onChange={handleInputChange}
            className={`w-full rounded-md border ${
              errors.email
                ? "border-red-500"
                : "border-dark_border border-opacity-60"
            } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-[#2b303b] dark:focus:border-primary`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{getEmailErrorMessage()}</p>
          )}
        </div>

        {/* Password Field with Eye Toggle */}
        <div className="mb-[22px]">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              name="password"
              value={loginData.password}
              onChange={handleInputChange}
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
                // Eye Slash Icon (hide password)
                <EyeOff size={20} />
              ) : (
                // Eye Icon (show password)
                <Eye size={20} />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">Password is required</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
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