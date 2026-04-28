"use client";

import { useEffect, useState, useRef, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Check, X } from "lucide-react";
import Loader from "@/components/ui/Loader";
import TextField from "@/components/ui/TextField";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { verifyEmail } from "@/app/api/auth/verify-email";

type PasswordFormData = {
  password: string;
};

type FormValidationErrors = {
  password: { error: boolean; message: string };
};

type FormTouchedFields = {
  password: boolean;
};

const initialFormData: PasswordFormData = {
  password: "",
};

const initialErrors: FormValidationErrors = {
  password: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  password: false,
};

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);
  const requestSentRef = useRef(false);

  // Form data and validation states for password setting
  const [formData, setFormData] = useState<PasswordFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Check if password setting is required
  const requiresPasswordSet = searchParams.get("p") === "1";

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Password validation states
  const passwordLength = formData.password.length >= 8;
  const hasLowercase = /[a-z]/.test(formData.password);
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

  // Password validation function
  const validatePassword = (password: string): boolean => {
    if (!password || password.length < 8 || password.length > 128) return false;

    // Check for at least one uppercase, lowercase, number, and special character
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return hasUppercase && hasLowercase && hasNumber && hasSpecial;
  };

  // Validate password field
  const validateField = (value: string): void => {
    if (!value) {
      setErrors({
        password: { error: true, message: "Password is required" },
      });
    } else if (value.length < 8) {
      setErrors({
        password: {
          error: true,
          message: "Password must be at least 8 characters",
        },
      });
    } else if (value.length > 128) {
      setErrors({
        password: {
          error: true,
          message: "Password must not exceed 128 characters",
        },
      });
    } else if (!validatePassword(value)) {
      setErrors({
        password: {
          error: true,
          message:
            "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
        },
      });
    } else {
      setErrors({
        password: { error: false, message: "" },
      });
    }
  };

  // Handle input blur
  const handleBlur = (): void => {
    setTouched({ password: true });
    validateField(formData.password);
    setIsPasswordFocused(false);
  };

  // Handle input change
  const handleChange = (value: string): void => {
    setFormData({ password: value });
    clearMessage();

    if (touched.password) {
      validateField(value);
    }
  };

  // Verify email function for direct verification (no password required)
  async function verifyEmailDirectly() {
    requestSentRef.current = true;

    try {
      const email = decodeURIComponent(searchParams.get("email") || "");
      const token = decodeURIComponent(searchParams.get("token") || "");

      if (!email || !token) {
        router.push("/");
        return;
      }

      const response = await verifyEmail({ email, token });

      if (response.success) {
        router.push("/");

        // Set a timeout to trigger the sign-in modal after navigation
        setTimeout(() => {
          // Dispatch event to open the sign-in modal with verification message
          if (typeof window !== "undefined") {
            const event = new CustomEvent("openSignInModal", {
              detail: {
                message:
                  response.message ||
                  "Email verified successfully! Please sign in to continue.",
                messageType: "success",
              },
            });
            window.dispatchEvent(event);
          }
        }, 500); // Give the router a moment to complete
      } else {
        router.push("/");
      }
    } catch (error: any) {
      // Navigate to home and show error message in sign-in modal
      router.push("/");

      setTimeout(() => {
        if (typeof window !== "undefined") {
          const event = new CustomEvent("openSignInModal", {
            detail: {
              message:
                error.message ||
                "Email verification failed. Please try again or contact support.",
              messageType: "error",
            },
          });
          window.dispatchEvent(event);
        }
      }, 500);
    } finally {
      setIsVerifying(false);
    }
  }

  // Handle form submission for password setting
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark field as touched
    setTouched({ password: true });

    // Validate password
    validateField(formData.password);

    const isValid = validatePassword(formData.password);

    if (!isValid) {
      setMessage("Please correct the password requirements and try again.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const email = decodeURIComponent(searchParams.get("email") || "");
      const token = decodeURIComponent(searchParams.get("token") || "");

      if (!email || !token) {
        router.push("/");
        return;
      }

      const response = await verifyEmail({
        email,
        token,
        password: formData.password.trim(),
      });

      if (response.success) {
        router.push("/");

        // Set a timeout to trigger the sign-in modal after navigation
        setTimeout(() => {
          // Dispatch event to open the sign-in modal with verification message
          if (typeof window !== "undefined") {
            const event = new CustomEvent("openSignInModal", {
              detail: {
                message:
                  response.message ||
                  "Email verified and password set successfully! Please sign in to continue.",
                messageType: "success",
              },
            });
            window.dispatchEvent(event);
          }
        }, 500);
      } else {
        const errorMessage =
          response.error ||
          response.message ||
          "Email verification failed. Please try again.";
        setMessage(errorMessage);
        setMessageType("error");
      }
    } catch (error: any) {
      let errorMessage = "Email verification failed. Please try again.";

      if (error.message.toLowerCase().includes("network")) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (error.message.toLowerCase().includes("validation")) {
        errorMessage = "Please check your information and try again.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Using ref to track if request was sent across re-renders
    if (requestSentRef.current) {
      return; // Early return if request was already sent
    }

    if (!requiresPasswordSet) {
      verifyEmailDirectly();
    } else {
      // If password is required, stop the loading state and show the form
      setIsVerifying(false);
    }
  }, [searchParams, router, requiresPasswordSet]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-md">
        {isVerifying ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            <h2 className="text-xl font-medium">Verifying your email...</h2>
            <p className="text-muted-foreground">Please wait a moment</p>
          </div>
        ) : requiresPasswordSet ? (
          <>
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold mb-2">Set Your Password</h2>
              <p className="text-muted-foreground">
                Please create a secure password to complete your account setup.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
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
                        onChange={(e) => handleChange(e.target.value)}
                        onBlur={handleBlur}
                        onFocus={() => setIsPasswordFocused(true)}
                        error={touched.password && errors.password?.error}
                        helperText={
                          touched.password ? errors.password?.message : ""
                        }
                        maxLength={128}
                        showCounter={false}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        tabIndex={-1}
                      >
                        <div className="pt-7">
                          {showPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Password Requirements - Only show when focused or has content */}
                {(isPasswordFocused || formData.password) && (
                  <div className="flex flex-col w-full">
                    <div className="bg-background rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-muted-foreground w-full animate-in fade-in duration-200">
                      <ul className="space-y-3">
                        <li className="flex items-center gap-2">
                          {passwordLength ? (
                            <Check
                              size={14}
                              className="text-[#16C0A5] flex-shrink-0"
                            />
                          ) : (
                            <X
                              size={14}
                              className="text-red-500 flex-shrink-0"
                            />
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
                            <X
                              size={14}
                              className="text-red-500 flex-shrink-0"
                            />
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
                            <X
                              size={14}
                              className="text-red-500 flex-shrink-0"
                            />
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
                            <X
                              size={14}
                              className="text-red-500 flex-shrink-0"
                            />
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
                            <X
                              size={14}
                              className="text-red-500 flex-shrink-0"
                            />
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
                      ? "bg-primary/70 cursor-not-allowed opacity-70"
                      : "bg-primary/80 hover:bg-primary active:bg-kitsa-navy"
                  }`}
                >
                  {loading ? <Loader /> : "Set Password & Verify Email"}
                </button>
              </div>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
}
