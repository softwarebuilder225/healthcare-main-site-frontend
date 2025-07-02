"use client";
import React, { useState, FormEvent } from "react";
import { toast } from "react-toastify";
import Loader from "@/components/Common/Loader";
import Logo from "@/components/Layout/Header/Logo";
import { forgotPassword } from "@/app/api/auth/forgot-password";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [loader, setLoader] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!email) {
      setMessage("Please enter your email address.");
      setMessageType("error");
      return;
    }

    setLoader(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await forgotPassword({ email });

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
              email: email,
            },
          });
          window.dispatchEvent(openResetEvent);
        }
      } else {
        setMessage(response.message || "Failed to send reset password link");
        setMessageType("info");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to send reset password link";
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
        <Logo />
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
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-[#2b303b] dark:focus:border-primary"
            required
          />
        </div>
        <div className="mb-5">
          <button
            type="submit"
            disabled={loader}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${
              loader ? "opacity-70 cursor-not-allowed" : ""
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
