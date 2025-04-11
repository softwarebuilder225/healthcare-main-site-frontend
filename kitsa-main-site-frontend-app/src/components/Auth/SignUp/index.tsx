"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Logo from "@/components/Layout/Header/Logo";
import Loader from "@/components/Common/Loader";
import SocialSignUp from "../SocialSignUp";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  userType: "patient" | "site-staff" | "sponsor-cro";
}

interface FormErrors {
  firstName: boolean;
  lastName: boolean;
  email: boolean;
  password: boolean;
  userType: boolean;
}

const SignUp = () => {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    userType: "patient",
  });
  const [errors, setErrors] = useState<FormErrors>({
    firstName: false,
    lastName: false,
    email: false,
    password: false,
    userType: false,
  });

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      firstName: !formData.firstName.trim(),
      lastName: !formData.lastName.trim(),
      email: !formData.email.trim(),
      password: !formData.password.trim() || formData.password.length < 6,
      userType: !formData.userType,
    };

    setErrors(newErrors);
    return (
      !newErrors.firstName &&
      !newErrors.lastName &&
      !newErrors.email &&
      !newErrors.password &&
      !newErrors.userType
    );
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field if it exists
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: false,
      }));
    }
  };

  const selectUserType = (userType: FormData["userType"]) => {
    setFormData((prev) => ({
      ...prev,
      userType,
    }));

    if (errors.userType) {
      setErrors((prev) => ({
        ...prev,
        userType: false,
      }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate the form
    if (!validateForm()) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    setLoading(true);

    try {
      // Transform the data to match the expected backend format
      const registerFormData = {
        name: `${formData.firstName} ${formData.lastName}`, // Combine first and last name
        email: formData.email,
        password: formData.password,
        userType: formData.userType,
      };

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerFormData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      toast.success("Successfully registered! You can now sign in.");

      // Close SignUp modal and open SignIn modal
      if (typeof window !== "undefined") {
        const event = new CustomEvent("openSignInModal", {
          detail: { closeSignUp: true },
        });
        window.dispatchEvent(event);
      }
    } catch (err) {
      console.error("Registration error:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-10 text-center mx-auto inline-block">
        <Logo />
      </div>

      <form onSubmit={handleSubmit}>
        {/* User Type Selection */}
        <div className="mb-6">
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`flex flex-col items-center justify-center p-4 rounded-lg cursor-pointer border ${
                formData.userType === "patient"
                  ? "border-primary bg-primary bg-opacity-5"
                  : "border-dark_border border-opacity-60"
              }`}
              onClick={() => selectUserType("patient")}
            >
              <div className="w-8 h-8 mb-2 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className={`w-6 h-6 ${
                    formData.userType === "patient"
                      ? "text-primary"
                      : "text-gray-500"
                  }`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zm-4 7a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <span
                className={`text-sm font-medium ${
                  formData.userType === "patient" ? "text-primary" : "text-mid"
                }`}
              >
                Patient
              </span>
            </div>

            <div
              className={`flex flex-col items-center justify-center p-4 rounded-lg cursor-pointer border ${
                formData.userType === "site-staff"
                  ? "border-primary bg-primary bg-opacity-5"
                  : "border-dark_border border-opacity-60"
              }`}
              onClick={() => selectUserType("site-staff")}
            >
              <div className="w-8 h-8 mb-2 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className={`w-6 h-6 ${
                    formData.userType === "site-staff"
                      ? "text-primary"
                      : "text-gray-500"
                  }`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <span
                className={`text-sm font-medium ${
                  formData.userType === "site-staff"
                    ? "text-primary"
                    : "text-mid"
                }`}
              >
                Site Staff
              </span>
            </div>

            <div
              className={`flex flex-col items-center justify-center p-4 rounded-lg cursor-pointer border ${
                formData.userType === "sponsor-cro"
                  ? "border-primary bg-primary bg-opacity-5"
                  : "border-dark_border border-opacity-60"
              }`}
              onClick={() => selectUserType("sponsor-cro")}
            >
              <div className="w-8 h-8 mb-2 flex items-center justify-center">
                {/* Ribbon icon for Sponsor/CRO */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  className={`w-6 h-6 ${
                    formData.userType === "sponsor-cro"
                      ? "text-primary"
                      : "text-gray-500"
                  }`}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                  />
                </svg>
              </div>
              <span
                className={`text-sm font-medium ${
                  formData.userType === "sponsor-cro"
                    ? "text-primary"
                    : "text-mid"
                }`}
              >
                Sponsor/CRO
              </span>
            </div>
          </div>
          {errors.userType && (
            <p className="text-red-500 text-sm mt-1">
              Please select a user type
            </p>
          )}
        </div>

        <SocialSignUp />

        <span className="z-1 relative my-8 block text-center before:content-[''] before:absolute before:h-px before:w-40% before:bg-dark_border before:bg-opacity-60 before:left-0 before:top-3 after:content-[''] after:absolute after:h-px after:w-40% after:bg-dark_border after:bg-opacity-60 after:top-3 after:right-0">
          {/* <span className="text-body-secondary relative z-10 inline-block px-3 text-base text-mid">
            OR
          </span> */}
        </span>

        {/* First Name and Last Name on the same line */}
        <div className="mb-[22px] grid grid-cols-2 gap-4">
          <div>
            <input
              type="text"
              placeholder="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`w-full rounded-md border ${
                errors.firstName
                  ? "border-red-500"
                  : "border-dark_border border-opacity-60"
              } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-1">
                First name is required
              </p>
            )}
          </div>

          <div>
            <input
              type="text"
              placeholder="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className={`w-full rounded-md border ${
                errors.lastName
                  ? "border-red-500"
                  : "border-dark_border border-opacity-60"
              } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-1">Last name is required</p>
            )}
          </div>
        </div>

        {/* Email Field */}
        <div className="mb-[22px]">
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full rounded-md border ${
              errors.email
                ? "border-red-500"
                : "border-dark_border border-opacity-60"
            } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">Valid email is required</p>
          )}
        </div>

        {/* Password Field */}
        <div className="mb-[22px]">
          <input
            type="password"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`w-full rounded-md border ${
              errors.password
                ? "border-red-500"
                : "border-dark_border border-opacity-60"
            } border-solid bg-transparent px-5 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary`}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">
              Password must be at least 6 characters
            </p>
          )}
        </div>

        {/* Submit Button with CustomButton styling */}
        <div className="mb-9">
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? <Loader /> : "Sign Up"}
          </button>
        </div>
      </form>

      <p className="text-body-secondary mb-4 text-mid text-base">
        By creating an account you are agree with our{" "}
        <a
          href="/terms-and-conditions"
          className="text-brand hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Terms of Service
        </a>{" "}
        and{" "}
        <a
          href="/privacy-policy"
          className="text-brand hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Privacy Policy
        </a>
      </p>

      <p className="text-body-secondary text-mid text-base">
        Already have an account?{" "}
        <button
          className="text-brand hover:underline"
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
