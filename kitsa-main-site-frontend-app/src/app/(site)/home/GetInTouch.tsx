"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import { submitContactForm } from "@/app/api/contact";
import {
  GetinTouchFormData,
  FormValidationErrors,
  FormTouchedFields,
} from "@/types/contact";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";

const GetInTouch = () => {
  const router = useRouter();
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

  // Clear any persisting messages when component mounts
  useEffect(() => {
    setMessage("");
    setMessageType("");
  }, []);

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
    // Create a copy of current errors to check after validation
    let hasErrors = false;

    // Validate each field and track if any have errors
    const fieldsToValidate = [
      "name",
      "company_name",
      "email",
      "role",
      "message",
    ] as const;

    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field]);
    });

    // Check current state after validation calls
    // Since setState is async, we need to check the actual values
    const nameValid =
      Boolean(formData.name.trim()) && formData.name.trim().length >= 2;
    const companyValid = Boolean(formData.company_name.trim());
    const emailValid =
      Boolean(formData.email.trim()) && validateEmail(formData.email);
    const roleValid = Boolean(formData.role.trim());
    const messageValid =
      Boolean(formData.message.trim()) && formData.message.trim().length >= 10;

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
      const response = await submitContactForm(formData);

      // Success case
      setMessage(
        response.message ||
          "Thank you for your message! We'll get back to you soon."
      );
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

      // Optionally redirect after a delay to let user see success message
      setTimeout(() => {
        // Clear message state before redirecting
        setMessage("");
        setMessageType("");
        // Use replace to ensure the component resets and scroll to top
        router.replace("/");
        // Scroll to top of the page
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 3000);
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
        className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]}`}
      >
        {message}
        {messageType === "success" && (
          <div className="mt-2 text-xs">
            Redirecting to home page in a few seconds...
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="relative pb-4 pt-12 sm:py-16">
      <form onSubmit={handleSubmit}>
        <div className="container mx-auto px-4">
          {/* Display message at the top */}
          {renderMessage()}

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="col-span-6">
              <div className="text-center lg:text-start">
                <h3 className="text-h3 font-semibold text-website-100 dark:text-white hidden sm:block">
                  Get in Touch
                </h3>
                <h3 className="text-28 font-semibold text-website-100 dark:text-white block sm:hidden">
                  Get in Touch
                </h3>
                <p className="text-base font-normal text-website-800 mt-2 dark:text-white/50 ">
                  Start Transforming Clinical Trials Today!
                </p>
              </div>

              {/* Contact info section - will be positioned at bottom on small screens */}
              <div className="mt-8 sm:mt-8 sm:flex sm:flex-col sm:items-start md:flex md:flex-col md:items-start lg:flex lg:flex-col lg:items-start hidden sm:block">
                {/* Email */}
                <div className="flex items-center sm:flex-row mb-4">
                  <div
                    className="relative flex-shrink-0 mr-2"
                    style={{
                      width: "20px",
                      height: "20px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Landing/sms.svg"
                      alt="Email"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <a
                      href="mailto:contact@kitsa.com"
                      className="text-body text-website-100 dark:text-white hover:no-underline"
                    >
                      contact@kitsa.com
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center sm:flex-row">
                  <div
                    className="relative flex-shrink-0 mr-2"
                    style={{
                      width: "20px",
                      height: "20px",
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src="/images/Landing/call-calling.svg"
                      alt="Call"
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div>
                    <a
                      href="tel:+19082802100"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-body text-website-100 dark:text-white hover:no-underline"
                    >
                      +1 908 280 2100
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col justify-start mt-8 lg:mt-0">
              {/* First row: Name and Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-[22px]">
                {/* Name field */}
                <TextField
                  label="Name"
                  id="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  onBlur={() => handleBlur("name")}
                  error={touched.name && errors.name.error}
                  helperText={touched.name ? errors.name.message : ""}
                  className="text-website-400"
                  required
                />

                {/* Company Name field */}
                <TextField
                  label="Company"
                  id="company_name"
                  placeholder="Enter company name"
                  value={formData.company_name}
                  onChange={(e) => handleChange("company_name", e.target.value)}
                  onBlur={() => handleBlur("company_name")}
                  error={touched.company_name && errors.company_name.error}
                  helperText={
                    touched.company_name ? errors.company_name.message : ""
                  }
                  required
                />
              </div>

              {/* Second row: Email and Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-[22px]">
                {/* Email field */}
                <TextField
                  label="Email"
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  error={touched.email && errors.email.error}
                  helperText={touched.email ? errors.email.message : ""}
                  required
                />

                {/* Role dropdown */}
                <div className="flex flex-col">
                  <label className="block text-sm text-secondary-900 font-medium mb-1">
                    Role<span className="text-[#BD1E31]">*</span>
                  </label>
                  <Select
                    id="role"
                    value={
                      formData.role
                        ? { value: formData.role, label: formData.role }
                        : null
                    }
                    onChange={(option: any) =>
                      handleChange("role", option?.value || "")
                    }
                    onBlur={() => handleBlur("role")}
                    options={[
                      {
                        value: "HealthcareProvider",
                        label: "Healthcare Provider",
                      },
                      {
                        value: "PI/Clinical Research Staff",
                        label: "PI/Clinical Research Staff",
                      },
                      { value: "Pharma", label: "Pharma" },
                      { value: "Patient", label: "Patient" },
                      { value: "Other", label: "Other" },
                    ]}
                    placeholder="Select your role"
                    isClearable={false}
                    isSearchable={false}
                    className={
                      touched.role && errors.role.error ? "border-error" : ""
                    }
                  />
                  {touched.role && errors.role.error && (
                    <div className="text-caption h-4 mt-1 px-3 text-[#be123c]">
                      {errors.role.message}
                    </div>
                  )}
                </div>
              </div>

              {/* Message Text Area */}
              <TextField
                label="Message"
                id="message"
                multiple={true}
                placeholder="Write message"
                value={formData.message}
                onChange={(e) => handleChange("message", e.target.value)}
                onBlur={() => handleBlur("message")}
                error={touched.message && errors.message.error}
                helperText={touched.message ? errors.message.message : ""}
                required
                rows={4}
                maxLength={500}
                showCounter={true}
              />

              {/* Submit Button */}
              <div className="mt-4 flex justify-start sm:justify-start md:justify-start lg:justify-start">
                <Button
                  title="Send"
                  variant="secondary"
                  type="submit"
                  disabled={loading}
                  endIcon={
                    loading ? <Spin size="small" color="white" /> : undefined
                  }
                />
              </div>
            </div>
          </div>

          {/* Contact info for small screens - placed at the bottom */}
          <div className="flex flex-row justify-center gap-8 mt-8 block sm:hidden">
            {/* Email for small screens */}
            <div className="flex items-center">
              <div
                className="relative flex-shrink-0 mr-2"
                style={{
                  width: "20px",
                  height: "20px",
                  flexShrink: 0,
                }}
              >
                <Image
                  src="/images/Landing/sms.svg"
                  alt="Email"
                  fill
                  className="object-contain"
                />
              </div>
              <a
                href="mailto:contact@kitsa.com"
                className="text-sm text-website-100 dark:text-white hover:no-underline"
              >
                contact@kitsa.com
              </a>
            </div>

            {/* Phone for small screens */}
            <div className="flex items-center">
              <div
                className="relative flex-shrink-0 mr-2"
                style={{
                  width: "20px",
                  height: "20px",
                  flexShrink: 0,
                }}
              >
                <Image
                  src="/images/Landing/call-calling.svg"
                  alt="Call"
                  fill
                  className="object-contain"
                />
              </div>

              <a
                href="tel:+19082802100"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-website-100 dark:text-white hover:no-underline"
              >
                +1 908 280 2100
              </a>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default GetInTouch;
