"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import CustomTextarea from "@/components/SharedComponent/CustomTextarea";
import { submitContactForm } from "@/app/api/contact";
import {
  ContactFormState,
  ValidationErrors,
  TouchedFields,
} from "@/types/contact";

const Contact = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Form state
  const [formData, setFormData] = useState<ContactFormState>({
    first_name: "",
    last_name: "",
    email: "",
    company_name: "",
    role: "",
    message: "",
  });

  // Errors state
  const [errors, setErrors] = useState<ValidationErrors>({
    first_name: { error: false, message: "" },
    last_name: { error: false, message: "" },
    email: { error: false, message: "" },
    company_name: { error: false, message: "" },
    role: { error: false, message: "" },
    message: { error: false, message: "" },
  });

  // Touched fields tracking
  const [touched, setTouched] = useState<TouchedFields>({
    first_name: false,
    last_name: false,
    email: false,
    company_name: false,
    role: false,
    message: false,
  });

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

  // Validate text field is not empty
  const validateRequired = (text: string): boolean => {
    return text.trim().length > 0;
  };

  // Validate field based on field name
  const validateField = (
    field: keyof ValidationErrors,
    value: string
  ): void => {
    switch (field) {
      case "first_name":
        if (!validateRequired(value)) {
          setErrors((prev) => ({
            ...prev,
            first_name: { error: true, message: "First name is required" },
          }));
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            first_name: {
              error: true,
              message: "First name must be at least 2 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            first_name: { error: false, message: "" },
          }));
        }
        break;

      case "last_name":
        if (!validateRequired(value)) {
          setErrors((prev) => ({
            ...prev,
            last_name: { error: true, message: "Last name is required" },
          }));
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            last_name: {
              error: true,
              message: "Last name must be at least 2 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            last_name: { error: false, message: "" },
          }));
        }
        break;

      case "email":
        if (!validateRequired(value)) {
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

      case "company_name":
        if (!validateRequired(value)) {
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

      case "role":
        if (!value) {
          setErrors((prev) => ({
            ...prev,
            role: { error: true, message: "Please select a role" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            role: { error: false, message: "" },
          }));
        }
        break;

      case "message":
        if (!validateRequired(value)) {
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

  // Validate all fields and return if form is valid
  const validateFields = (): boolean => {
    // Validate each field and check current state
    const firstNameValid = formData.first_name.trim() !== '' && formData.first_name.trim().length >= 2;
    const lastNameValid = formData.last_name.trim() !== '' && formData.last_name.trim().length >= 2;
    const emailValid = formData.email.trim() !== '' && validateEmail(formData.email);
    const companyValid = formData.company_name.trim() !== '';
    const roleValid = formData.role.trim() !== '';
    const messageValid = formData.message.trim() !== '' && formData.message.trim().length >= 10;

    // Update error states
    const fields: (keyof ValidationErrors)[] = [
      "first_name",
      "last_name",
      "email",
      "company_name",
      "role",
      "message",
    ];

    fields.forEach((field) => {
      validateField(field, formData[field]);
    });

    return firstNameValid && lastNameValid && emailValid && companyValid && roleValid && messageValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof TouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof ValidationErrors, formData[field]);
  };

  // Handle form change
  const handleChange =
    (field: keyof ContactFormState) =>
      (value: string): void => {
        setFormData({
          ...formData,
          [field]: value,
        });

        // Clear any existing messages when user starts typing
        clearMessage();

        if (touched[field as keyof TouchedFields]) {
          validateField(field as keyof ValidationErrors, value);
        }
      };

  // Handle role select change
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const value = e.target.value;
    setFormData({
      ...formData,
      role: value,
    });

    // Clear any existing messages when user interacts
    clearMessage();

    if (touched.role) {
      validateField("role", value);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: TouchedFields = {
      first_name: true,
      last_name: true,
      email: true,
      company_name: true,
      role: true,
      message: true,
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
      const response = await submitContactForm({
        name: `${formData.first_name} ${formData.last_name}`,
        company_name: formData.company_name,
        role: formData.role,
        email: formData.email,
        message: formData.message,
      });

      // Success case
      setMessage(response.message || "Thank you for your message! We'll get back to you soon.");
      setMessageType('success');

      // Clear form data after successful submission
      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        company_name: "",
        role: "",
        message: "",
      });

      // Reset touched fields
      setTouched({
        first_name: false,
        last_name: false,
        email: false,
        company_name: false,
        role: false,
        message: false,
      });

      // Reset errors
      setErrors({
        first_name: { error: false, message: "" },
        last_name: { error: false, message: "" },
        email: { error: false, message: "" },
        company_name: { error: false, message: "" },
        role: { error: false, message: "" },
        message: { error: false, message: "" },
      });

      // Optionally redirect after a delay to let user see success message
      setTimeout(() => {
        router.push("/");
      }, 3000);

    } catch (error) {
      console.error("Error sending message:", error);

      let errorMessage = "Failed to send message. Please try again.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('email')) {
          errorMessage = "Invalid email address. Please check your email and try again.";
        } else if (error.message.toLowerCase().includes('rate')) {
          errorMessage = "Too many requests. Please wait a moment before trying again.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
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
      <div className={`mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]}`}>
        {message}
        {messageType === 'success' && (
          <div className="mt-2 text-xs">
            Redirecting to home page in a few seconds...
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="relative pb-0 pt-14">
      <div className="container mx-auto lg:max-w-screen-lg md:max-w-screen-md mt-10 mb-10 px-4">
        <div className="text-center mb-10">
          <h2 className="text-h2 font-bold text-[#030405] dark:text-white lg:max-w-60% mx-auto hidden sm:block">
            Get <span style={{ color: "#309ce1" }}>In Touch</span>
          </h2>
          <h3 className="text-28 font-semibold text-[#030405] dark:text-white lg:max-w-60% mx-auto block sm:hidden">
            Get <span style={{ color: "#309ce1" }}>In Touch</span>
          </h3>
          <p className="text-body-lg font-normal text-[#525866] dark:text-white mt-4 hidden sm:block">
            We'd love to talk about how we can help you
          </p>
          <p className="text-body font-normal text-[#525866] dark:text-white mt-4 block sm:hidden">
            We'd love to talk about how we can help you
          </p>
        </div>

        {/* Display message */}
        {renderMessage()}

        <form onSubmit={handleSubmit}>
          {/* Mobile layout (visible only on small screens) */}
          <div className="md:hidden grid grid-cols-1 gap-5 rounded-lg shadow-sm p-4 border border-gray-100 dark:border-gray-700">
            {/* First Name and Last Name */}
            <div className="grid grid-cols-1 gap-4">
              <CustomInput
                label="First Name"
                id="first_name_mobile"
                placeholder="First Name"
                value={formData.first_name}
                onChange={handleChange("first_name")}
                onBlur={() => handleBlur("first_name")}
                error={touched.first_name && errors.first_name.error}
                helperText={touched.first_name ? errors.first_name.message : ""}
                required
              />

              <CustomInput
                label="Last Name"
                id="last_name_mobile"
                placeholder="Last Name"
                value={formData.last_name}
                onChange={handleChange("last_name")}
                onBlur={() => handleBlur("last_name")}
                error={touched.last_name && errors.last_name.error}
                helperText={touched.last_name ? errors.last_name.message : ""}
                required
              />
            </div>

            {/* Email */}
            <CustomInput
              label="Email"
              id="email_mobile"
              placeholder="Company Email"
              type="email"
              value={formData.email}
              onChange={handleChange("email")}
              onBlur={() => handleBlur("email")}
              error={touched.email && errors.email.error}
              helperText={touched.email ? errors.email.message : ""}
              required
            />

            {/* Company Name */}
            <CustomInput
              label="Company Name"
              id="company_name_mobile"
              placeholder="Company Name"
              value={formData.company_name}
              onChange={handleChange("company_name")}
              onBlur={() => handleBlur("company_name")}
              error={touched.company_name && errors.company_name.error}
              helperText={
                touched.company_name ? errors.company_name.message : ""
              }
              required
            />

            {/* Role Dropdown */}
            <div className="mb-4">
              <label className="block text-label text-gray-600 dark:text-gray-400 mb-1">
                Role <span className="text-[#be123c]">*</span>
              </label>
              <div className="relative border-[1.5px] border-secondary-300 rounded-lg h-14 transition-colors duration-300">
                <select
                  name="role"
                  id="role_mobile"
                  value={formData.role}
                  onChange={handleRoleChange}
                  onBlur={() => handleBlur("role")}
                  required
                  className={`w-full h-full rounded-lg border-none bg-transparent px-3 py-0 text-secondary-900 focus:outline-none appearance-none ${
                    touched.role && errors.role.error ? "border-error" : ""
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
                <div className="text-caption h-4 mt-1 px-3 text-[#be123c]">
                  {errors.role.message}
                </div>
              )}
            </div>

            {/* Message Text Area */}
            <CustomTextarea
              label="Message"
              id="message_mobile"
              placeholder="Write your message"
              value={formData.message}
              onChange={handleChange("message")}
              onBlur={() => handleBlur("message")}
              error={touched.message && errors.message.error}
              helperText={touched.message ? errors.message.message : ""}
              rows={4}
              required
            />

            {/* Submit Button */}
            <div className="flex justify-center">
              <CustomButton
                name="Get Started"
                loading={loading}
                type="submit"
                onClick={() => {}}
              />
            </div>
          </div>

          {/* Contact Information Card for mobile */}
          <div className="md:hidden mt-5 w-full bg-primary/90 dark:bg-primary rounded-lg shadow-md p-8">
            <h4 className="text-h4 font-semibold mt-4 text-white dark:text-white">
              Contact Information
            </h4>

            <div className="space-y-6 mt-8">
              {/* Email */}
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <a
                    href="mailto:contact@kitsa.com"
                    className="text-body-sm text-white dark:text-white hover:no-underline"
                  >
                    contact@kitsa.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                </div>
                <div>
                  <a
                    href="tel:+19082802100"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-sm text-white dark:text-white hover:no-underline"
                  >
                    +1 908 280 2100
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
                <div>
                  <a
                    href="https://maps.app.goo.gl/752mDY39Dk1tiNx67"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-sm text-white dark:text-white hover:no-underline"
                  >
                    200 Connell Dr, Suite 1000, Berkeley
                    <br />
                    Heights, NJ 07922
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop layout for md and lg screens */}
          <div className="hidden md:grid grid-cols-12 gap-5 rounded-lg shadow-sm p-4 border border-gray-100 dark:border-gray-700">
            <div className="col-span-5 flex justify-start">
              {/* Contact Information Card */}
              <div className="w-full h-full bg-primary/90 dark:bg-primary rounded-lg shadow-md p-8 flex flex-col">
                <h3 className="text-h3 font-semibold mt-4 text-white dark:text-white">
                  Contact Information
                </h3>

                <div className="space-y-8 mt-8">
                  {/* Email */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div>
                      <a
                        href="mailto:contact@kitsa.com"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        contact@kitsa.com
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                    </div>
                    <div>
                      <a
                        href="tel:+19082802100"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        +1 908 280 2100
                      </a>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <a
                        href="https://maps.app.goo.gl/752mDY39Dk1tiNx67"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        200 Connell Dr, Suite 1000, Berkeley
                        <br />
                        Heights, NJ 07922
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-center">
              {/* First Name and Last Name on one line */}
              <div className="flex gap-4 mb-[22px]">
                <div className="flex-1">
                  <CustomInput
                    label="First Name"
                    id="first_name"
                    placeholder="First Name"
                    value={formData.first_name}
                    onChange={handleChange("first_name")}
                    onBlur={() => handleBlur("first_name")}
                    error={touched.first_name && errors.first_name.error}
                    helperText={
                      touched.first_name ? errors.first_name.message : ""
                    }
                    required
                  />
                </div>
                <div className="flex-1">
                  <CustomInput
                    label="Last Name"
                    id="last_name"
                    placeholder="Last Name"
                    value={formData.last_name}
                    onChange={handleChange("last_name")}
                    onBlur={() => handleBlur("last_name")}
                    error={touched.last_name && errors.last_name.error}
                    helperText={
                      touched.last_name ? errors.last_name.message : ""
                    }
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="mb-[22px]">
                <CustomInput
                  label="Email"
                  id="email"
                  placeholder="Company Email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange("email")}
                  onBlur={() => handleBlur("email")}
                  error={touched.email && errors.email.error}
                  helperText={touched.email ? errors.email.message : ""}
                  required
                />
              </div>

              {/* Company Name */}
              <div className="mb-[22px]">
                <CustomInput
                  label="Company Name"
                  id="company_name"
                  placeholder="Company Name"
                  value={formData.company_name}
                  onChange={handleChange("company_name")}
                  onBlur={() => handleBlur("company_name")}
                  error={touched.company_name && errors.company_name.error}
                  helperText={
                    touched.company_name ? errors.company_name.message : ""
                  }
                  required
                />
              </div>

              {/* Role Dropdown */}
              <div className="mb-[22px]">
                <label className="block text-label text-gray-600 dark:text-gray-400 mb-1">
                  Role <span className="text-[#be123c]">*</span>
                </label>
                <div className="relative border-[1.5px] border-secondary-300 rounded-lg h-14 transition-colors duration-300">
                  <select
                    name="role"
                    id="role"
                    value={formData.role}
                    onChange={handleRoleChange}
                    onBlur={() => handleBlur("role")}
                    required
                    className={`w-full h-full rounded-lg border-none bg-transparent px-3 py-0 text-secondary-900 focus:outline-none appearance-none ${
                      touched.role && errors.role.error ? "border-error" : ""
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
                  <div className="text-caption h-4 mt-1 px-3 text-[#be123c]">
                    {errors.role.message}
                  </div>
                )}
              </div>

              {/* Message Text Area */}
              <div className="mb-6">
                <CustomTextarea
                  label="Message"
                  id="message"
                  placeholder="Write your message"
                  value={formData.message}
                  onChange={handleChange("message")}
                  onBlur={() => handleBlur("message")}
                  error={touched.message && errors.message.error}
                  helperText={touched.message ? errors.message.message : ""}
                  rows={4}
                  required
                />
              </div>

              {/* Submit Button */}
              <div>
                <CustomButton
                  name="Get Started"
                  loading={loading}
                  type="submit"
                  onClick={() => {}}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;