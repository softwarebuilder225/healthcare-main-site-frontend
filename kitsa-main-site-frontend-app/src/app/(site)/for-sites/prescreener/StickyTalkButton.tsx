"use client";
import React, { useState, FormEvent } from "react";
import { MessageCircleMore, X } from "lucide-react";
import { submitContactForm } from "@/app/api/common/contact";

// Types
interface GetinTouchFormData {
  name: string;
  company_name: string;
  email: string;
  role: string;
  message: string;
}

interface FormValidationErrors {
  name: { error: boolean; message: string };
  company_name: { error: boolean; message: string };
  email: { error: boolean; message: string };
  role: { error: boolean; message: string };
  message: { error: boolean; message: string };
}

interface FormTouchedFields {
  name: boolean;
  company_name: boolean;
  email: boolean;
  role: boolean;
  message: boolean;
}

const StickyTalkButton = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  const [formData, setFormData] = useState<GetinTouchFormData>({
    name: "",
    company_name: "",
    email: "",
    role: "",
    message: "",
  });

  // Validation errors state
  const [errors, setErrors] = useState<FormValidationErrors>({
    name: { error: false, message: "" },
    company_name: { error: false, message: "" },
    email: { error: false, message: "" },
    role: { error: false, message: "" },
    message: { error: false, message: "" },
  });

  // Touched fields tracking
  const [touched, setTouched] = useState<FormTouchedFields>({
    name: false,
    company_name: false,
    email: false,
    role: false,
    message: false,
  });

  const handleClick = () => {
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    // Clear messages when closing drawer
    setMessage("");
    setMessageType("");
  };

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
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
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must be at least 2 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            name: { error: false, message: "" },
          }));
        }
        break;

      case "company_name":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            company_name: { error: true, message: "Company name is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            company_name: { error: false, message: "" },
          }));
        }
        break;

      case "email":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            email: { error: true, message: "Email is required" },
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

      case "role":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            role: { error: true, message: "Role is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            role: { error: false, message: "" },
          }));
        }
        break;

      case "message":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            message: { error: true, message: "Message is required" },
          }));
        } else if (value.trim().length < 10) {
          setErrors((prev) => ({
            ...prev,
            message: {
              error: true,
              message: "Message must be at least 10 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            message: { error: false, message: "" },
          }));
        }
        break;
    }
  };

  // Run validation on all fields and return if form is valid
  const validateFields = (): boolean => {
    // Validate each field and check current state
    const nameValid =
      Boolean(formData.name.trim()) && formData.name.trim().length >= 2;
    const companyValid = Boolean(formData.company_name.trim());
    const emailValid =
      Boolean(formData.email.trim()) && validateEmail(formData.email);
    const roleValid = Boolean(formData.role.trim());
    const messageValid =
      Boolean(formData.message.trim()) && formData.message.trim().length >= 10;

    // Update error states
    const fields: (keyof FormValidationErrors)[] = [
      "name",
      "company_name",
      "email",
      "role",
      "message",
    ];

    fields.forEach((field) => {
      validateField(field, formData[field]);
    });

    return nameValid && companyValid && emailValid && roleValid && messageValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (
    field: keyof GetinTouchFormData,
    value: string
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear any existing messages when user starts typing
    clearMessage();

    if (touched[field as keyof FormTouchedFields]) {
      validateField(field as keyof FormValidationErrors, value);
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
      company_name: true,
      email: true,
      role: true,
      message: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors below and try again.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      await submitContactForm(formData);

      // Success case
      setMessage("Thank you for your message! We'll get back to you soon.");
      setMessageType("success");

      // Clear form data after successful submission
      setFormData({
        name: "",
        company_name: "",
        email: "",
        role: "",
        message: "",
      });

      // Reset touched fields
      setTouched({
        name: false,
        company_name: false,
        email: false,
        role: false,
        message: false,
      });

      // Reset errors
      setErrors({
        name: { error: false, message: "" },
        company_name: { error: false, message: "" },
        email: { error: false, message: "" },
        role: { error: false, message: "" },
        message: { error: false, message: "" },
      });

      // Close drawer after successful submission with a delay to show success message
      setTimeout(() => {
        closeDrawer();
      }, 2000);
    } catch (error) {
      console.error("Error sending message:", error);

      let errorMessage = "Failed to send message. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("email")) {
          errorMessage =
            "Invalid email address. Please check your email and try again.";
        } else if (error.message.toLowerCase().includes("rate")) {
          errorMessage =
            "Too many requests. Please wait a moment before trying again.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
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
      "": "", // Add empty string case
    };

    return (
      <div
        className={`mb-4 p-3 rounded-md border text-xs ${messageClasses[messageType]}`}
      >
        {message}
        {messageType === "success" && (
          <div className="mt-1 text-xs opacity-75">Closing in a moment...</div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Sticky Talk Button */}
      <button
        onClick={handleClick}
        className="fixed bottom-20 right-6 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 z-50 flex items-center gap-1"
        style={{ height: "40px", padding: "8px 18px", fontSize: "14px" }}
      >
        {/* Chat Icon */}
        <div className="w-6 h-6 flex items-center justify-center">
          <MessageCircleMore className="w-5 h-5 text-white" />
        </div>

        {/* Text */}
        <span>Talk to us</span>
      </button>

      {/* Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity duration-300"
          onClick={closeDrawer}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed bottom-20 right-6 w-96 h-[710px] bg-white shadow-xl rounded-lg transform transition-all duration-300 ease-in-out z-50 flex flex-col ${
          isDrawerOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-8 opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="border-b border-gray-200 p-4 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Get in Touch</h2>
          <button
            onClick={closeDrawer}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <div className="p-4 flex-1 overflow-y-auto">
          {/* Display message */}
          {renderMessage()}

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Name Field */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                onBlur={() => handleBlur("name")}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  touched.name && errors.name.error
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Your full name"
              />
              {touched.name && errors.name.error && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.name.message}
                </div>
              )}
            </div>

            {/* Company Field */}
            <div>
              <label
                htmlFor="company_name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Company *
              </label>
              <input
                type="text"
                id="company_name"
                name="company_name"
                required
                value={formData.company_name}
                onChange={(e) => handleChange("company_name", e.target.value)}
                onBlur={() => handleBlur("company_name")}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  touched.company_name && errors.company_name.error
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Your company name"
              />
              {touched.company_name && errors.company_name.error && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.company_name.message}
                </div>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  touched.email && errors.email.error
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="your.email@example.com"
              />
              {touched.email && errors.email.error && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.email.message}
                </div>
              )}
            </div>

            {/* Role Field */}
            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Role *
              </label>
              <div className="relative">
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={(e) => handleChange("role", e.target.value)}
                  onBlur={() => handleBlur("role")}
                  required
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none ${
                    touched.role && errors.role.error
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                >
                  <option value="" disabled>
                    Select your role
                  </option>
                  <option value="HealthcareProvider">
                    Healthcare Provider
                  </option>
                  <option value="PI/Clinical Research Staff">
                    PI/Clinical Research Staff
                  </option>
                  <option value="Pharma">Pharma</option>
                  <option value="Patient">Patient</option>
                  <option value="Other">Other</option>
                </select>
                <div className="pointer-events-none absolute top-1/2 transform -translate-y-1/2 right-3 flex items-center text-gray-400">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {touched.role && errors.role.error && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.role.message}
                </div>
              )}
            </div>

            {/* Message Field */}
            <div>
              <label
                htmlFor="message"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                value={formData.message}
                onChange={(e) => handleChange("message", e.target.value)}
                onBlur={() => handleBlur("message")}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none ${
                  touched.message && errors.message.error
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Tell us how we can help you..."
              />
              {touched.message && errors.message.error && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.message.message}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`w-full font-medium py-2.5 px-4 rounded-full transition-colors duration-200 ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                } text-white`}
              >
                {loading ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default StickyTalkButton;
