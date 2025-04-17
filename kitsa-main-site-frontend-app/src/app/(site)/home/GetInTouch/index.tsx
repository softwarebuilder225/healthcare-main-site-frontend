"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import CustomTextarea from "@/components/SharedComponent/CustomTextarea";

interface FormData {
  name: string;
  company_name: string;
  email: string;
  role: string;
  message: string;
}

interface ErrorState {
  error: boolean;
  message: string;
}

interface ValidationErrors {
  name: ErrorState;
  company_name: ErrorState;
  email: ErrorState;
  role: ErrorState;
  message: ErrorState;
}

interface TouchedFields {
  name: boolean;
  company_name: boolean;
  email: boolean;
  role: boolean;
  message: boolean;
}

const GetInTouch = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    company_name: "",
    email: "",
    role: "",
    message: "",
  });

  // Validation errors state
  const [errors, setErrors] = useState<ValidationErrors>({
    name: { error: false, message: "" },
    company_name: { error: false, message: "" },
    email: { error: false, message: "" },
    role: { error: false, message: "" },
    message: { error: false, message: "" },
  });

  // Touched fields tracking
  const [touched, setTouched] = useState<TouchedFields>({
    name: false,
    company_name: false,
    email: false,
    role: false,
    message: false,
  });

  // Validate email format
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validate single field
  const validateField = (
    field: keyof ValidationErrors,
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

  // Run validation on all fields
  const validateFields = (): boolean => {
    validateField("name", formData.name);
    validateField("company_name", formData.company_name);
    validateField("email", formData.email);
    validateField("role", formData.role);
    validateField("message", formData.message);

    // Check if any errors exist
    return !Object.values(errors).some((error) => error.error);
  };

  // Handle input blur
  const handleBlur = (field: keyof TouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof ValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (field: keyof FormData, value: string): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field as keyof ValidationErrors, value);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched: TouchedFields = {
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
      toast.error("Please correct the errors before submitting.");
      return;
    }

    setLoading(true);

    try {
      // Call your Next.js API route with proper error handling
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      // Parse the response
      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.log("Response text:", text);
        data = { message: text };
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.message ||
            "Failed to send message. Please try again later."
        );
      }

      toast.success("Message sent successfully!");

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

      // Optionally redirect
      router.push("/");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to send message"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative pb-4 pt-12 sm:py-16">
      <form onSubmit={handleSubmit}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="col-span-6">
              <div className="text-center lg:text-start">
                <h3 className="text-h3 font-semibold text-primary dark:text-white hidden sm:block">
                  Get in Touch
                </h3>
                <h3 className="text-28 font-semibold text-primary dark:text-white block sm:hidden">
                  Get in Touch
                </h3>
                <p className="text-base font-normal text-secondary mt-2 dark:text-white/50 ">
                  Start Transforming Clinical Trials Today!
                </p>
              </div>

              {/* Contact info section - will be positioned at bottom on small screens */}
              <div className="mt-8 sm:mt-8 sm:flex sm:flex-col sm:items-start md:flex md:flex-col md:items-start lg:flex lg:flex-col lg:items-start hidden sm:block">
                {/* Email */}
                <div className="flex items-start sm:flex-row mb-4">
                  <div className="flex-shrink-0 mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-black"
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
                      className="text-body font-bold text-secondary dark:text-white hover:no-underline"
                    >
                      contact@kitsa.com
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start sm:flex-row">
                  <div className="flex-shrink-0 mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-black"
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
                      className="text-body font-bold text-secondary dark:text-white hover:no-underline"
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
                <CustomInput
                  label="Name"
                  id="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(value) => handleChange("name", value)}
                  onBlur={() => handleBlur("name")}
                  error={touched.name && errors.name.error}
                  helperText={touched.name ? errors.name.message : ""}
                  required
                />

                {/* Company Name field */}
                <CustomInput
                  label="Company"
                  id="company_name"
                  placeholder="Company Name"
                  value={formData.company_name}
                  onChange={(value) => handleChange("company_name", value)}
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
                <CustomInput
                  label="Email"
                  id="email"
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(value) => handleChange("email", value)}
                  onBlur={() => handleBlur("email")}
                  error={touched.email && errors.email.error}
                  helperText={touched.email ? errors.email.message : ""}
                  required
                />

                {/* Role dropdown */}
                <div className="flex flex-col">
                  <div className="relative border-[1.5px] border-secondary-300 rounded-lg h-14 transition-colors duration-300">
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={(e) => handleChange("role", e.target.value)}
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
                    <div className="text-caption h-4 mt-1 px-3 text-error">
                      {errors.role.message}
                    </div>
                  )}
                </div>
              </div>

              {/* Message Text Area */}
              <CustomTextarea
                label="Message"
                id="message"
                placeholder="Write message"
                value={formData.message}
                onChange={(value) => handleChange("message", value)}
                onBlur={() => handleBlur("message")}
                error={touched.message && errors.message.error}
                helperText={touched.message ? errors.message.message : ""}
                required
                rows={4}
              />

              {/* Submit Button */}
              <div className="mt-4 flex justify-start sm:justify-start md:justify-start lg:justify-start">
                <CustomButton
                  name="Send Message"
                  onClick={() => {}} // The button will use type="submit" so we don't need onClick handler
                  loading={loading}
                  type="submit"
                />
              </div>
            </div>
          </div>

          {/* Contact info for small screens - placed at the bottom */}
          <div className="flex flex-row justify-center gap-8 mt-8 block sm:hidden">
            {/* Email for small screens */}
            <div className="flex items-center">
              <div className="flex-shrink-0 mr-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-black"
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
              <a
                href="mailto:contact@kitsa.com"
                className="text-sm text-mid dark:text-white hover:no-underline"
              >
                contact@kitsa.com
              </a>
            </div>

            {/* Phone for small screens */}
            <div className="flex items-center">
              <div className="flex-shrink-0 mr-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-black"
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
              <a
                href="tel:+19082802100"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-mid dark:text-white hover:no-underline"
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
