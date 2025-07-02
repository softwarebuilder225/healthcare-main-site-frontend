"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { useAuth } from "@/components/Contexts/AuthContext";
import {
  User,
  PersonalInfo,
  CountryOption,
  ContactInfo,
  UserProfile,
} from "@/types/user";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import Link from "next/link";
import { useState, useEffect, FormEvent, useMemo, useRef } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

// Initialize the countries library
countries.registerLocale(en);

// Define our error state interface
export interface ErrorState {
  error: boolean;
  message: string;
}

// Define our validation errors interface
export interface ValidationErrors {
  name: ErrorState;
  email: ErrorState;
  date_of_birth: ErrorState;
  company_name: ErrorState;
  phone_primary: ErrorState;
  state: ErrorState;
  postal_code: ErrorState;
}

// Define our touched fields interface
export interface TouchedFields {
  name: boolean;
  email: boolean;
  date_of_birth: boolean;
  company_name: boolean;
  phone_primary: boolean;
  state: boolean;
  postal_code: boolean;
}

export default function AccountProfileContactPage() {
  const { user, token } = useAuth();

  // Function to map User to PersonalInfo
  const mapUserToPersonalInfo = (user: User | null): PersonalInfo => {
    return {
      user_id: user?.user_id || user?.id || "",
      name: user?.name || "",
      email: user?.email || "",
      date_of_birth: user?.date_of_birth || "",
      company_name: user?.company_name || "",
    };
  };

  // Use the mapping function to initialize personalInfo
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(
    mapUserToPersonalInfo(user)
  );

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    phone_primary: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: null,
  });

  // Add loading states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Get country options using countryList
  const countryOptions = useMemo(() => countryList().getData(), []);

  // Validation errors state - Removed postal_code from validation errors
  const [errors, setErrors] = useState<ValidationErrors>({
    name: { error: false, message: "" },
    email: { error: false, message: "" },
    date_of_birth: { error: false, message: "" },
    company_name: { error: false, message: "" },
    phone_primary: { error: false, message: "" },
    state: { error: false, message: "" },
    postal_code: { error: false, message: "" },
  });

  // Touched fields tracking - Removed postal_code from touched fields
  const [touched, setTouched] = useState<TouchedFields>({
    name: false,
    email: false,
    date_of_birth: false,
    company_name: false,
    phone_primary: false,
    state: false,
    postal_code: false,
  });

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Helper function to format date from YYYY-MM-DD to MM/DD/YYYY
  const formatDateForDisplay = (dateString: string): string => {
    try {
      if (!dateString) return "";

      const [year, month, day] = dateString.split("-");
      return `${month}/${day}/${year}`;
    } catch (error) {
      console.warn("Error formatting date:", error);
      return dateString;
    }
  };

  // Function to fetch user profile data
  const fetchUserProfile = async () => {
    if (!token) return;

    setIsLoading(true);
    clearMessage();

    if (user?.id) {
      try {
        const response = await getUserProfile({ user_id: user?.id });
        if (response?.status !== "success") {
          throw new Error(response?.message || "No user profile data found");
        }

        const profile = response?.data || {};

        // Extract user data, handling the specific response format
        const userData: Partial<UserProfile> = {
          user_id: profile?.user_id || "",
          name: profile?.name || "",
          email: user?.email || "",
          date_of_birth: profile?.date_of_birth || "",
          company_name: profile?.company_name || "",
          phone_primary: profile?.phone_primary || "",
          address_line1: profile?.address_line1 || "",
          address_line2: profile?.address_line2 || "",
          city: profile?.city || "",
          state: profile?.state || "",
          postal_code: profile?.postal_code || "",
          country: profile?.country || "",
        };

        // Update personal info
        setPersonalInfo({
          user_id: userData.user_id?.toString() || "",
          name: userData.name || "",
          email: userData.email || "",
          date_of_birth: userData.date_of_birth
            ? formatDateForDisplay(userData.date_of_birth)
            : "",
          company_name: userData.company_name || "",
        });

        // Convert alpha-3 country code to alpha-2 if it exists
        let countryValue = userData.country || "";
        let countryObject: CountryOption | null = null;

        if (countryValue && countryValue.length === 3) {
          try {
            // Convert alpha-3 code to alpha-2 for dropdown display
            const alpha2Code = countries.alpha3ToAlpha2(countryValue);

            if (alpha2Code) {
              // Find country object that matches the alpha-2 code
              const foundCountry = countryOptions.find(
                (option) => option.value === alpha2Code
              );

              if (foundCountry) {
                countryObject = foundCountry;
              }
            }
          } catch (error) {
            console.warn(
              `Could not convert country code: ${countryValue}`,
              error
            );
          }
        }

        // Update contact info
        setContactInfo({
          phone_primary: userData.phone_primary || "",
          address_line1: userData.address_line1 || "",
          address_line2: userData.address_line2 || "",
          city: userData.city || "",
          state: userData.state || "",
          postal_code: userData.postal_code || "",
          country: countryObject,
        });
      } catch (error) {
        console.error("Error fetching user profile:", error);

        let errorMessage = "Could not load profile information. Please try again later.";

        if (error instanceof Error) {
          if (error.message.toLowerCase().includes('network')) {
            errorMessage = "Network error. Please check your connection and try again.";
          } else if (error.message) {
            errorMessage = error.message;
          }
        }

        setMessage(errorMessage);
        setMessageType('error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Updated: Phone number validation to only allow numeric values
  const validatePhoneNumber = (phone: string): boolean => {
    // Skip validation if the field is empty
    if (!phone || phone.trim() === "") {
      return true;
    }

    // Only allow numeric characters
    const re = /^\d+$/;
    return re.test(phone);
  };

  // Validate date format (MM/DD/YYYY)
  const validateDate = (date: string): boolean => {
    if (!date) return true; // Optional field
    const re = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    if (!re.test(date)) return false;

    // Additional check for valid date
    const parts = date.split("/");
    const month = parseInt(parts[0], 10);
    const day = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    const d = new Date(year, month - 1, day);
    return (
      d.getMonth() === month - 1 &&
      d.getDate() === day &&
      d.getFullYear() === year &&
      year > 1900 &&
      year <= new Date().getFullYear()
    );
  };

  // Validate text to ensure it contains no numbers
  const validateNoNumbers = (text: string): boolean => {
    return !/\d/.test(text);
  };

  // Run validation on all fields
  const validateFields = (): boolean => {
    const newErrors = { ...errors };

    // Full Name validation
    if (!personalInfo.name.trim()) {
      newErrors.name = { error: true, message: "Full name is required" };
    } else if (personalInfo.name.trim().length < 3) {
      newErrors.name = {
        error: true,
        message: "Full name must be at least 3 characters",
      };
    } else if (!validateNoNumbers(personalInfo.name)) {
      newErrors.name = {
        error: true,
        message: "Full name should not contain numbers",
      };
    } else {
      newErrors.name = { error: false, message: "" };
    }

    // Email validation
    if (!personalInfo.email.trim()) {
      newErrors.email = { error: true, message: "Email is required" };
    } else if (!validateEmail(personalInfo.email)) {
      newErrors.email = {
        error: true,
        message: "Please enter a valid email address",
      };
    } else {
      newErrors.email = { error: false, message: "" };
    }

    // Date of Birth validation (optional)
    if (
      personalInfo.date_of_birth &&
      !validateDate(personalInfo.date_of_birth)
    ) {
      newErrors.date_of_birth = {
        error: true,
        message: "Please enter a valid date (MM/DD/YYYY)",
      };
    } else {
      newErrors.date_of_birth = { error: false, message: "" };
    }

    // Updated: Phone Number validation - Only allow numbers
    if (
      contactInfo.phone_primary &&
      !validatePhoneNumber(contactInfo.phone_primary)
    ) {
      newErrors.phone_primary = {
        error: true,
        message: "Phone number should only contain numeric digits",
      };
    } else {
      newErrors.phone_primary = { error: false, message: "" };
    }

    // State validation - no numbers allowed
    if (contactInfo.state && !validateNoNumbers(contactInfo.state)) {
      newErrors.state = {
        error: true,
        message: "State should not contain numbers",
      };
    } else {
      newErrors.state = { error: false, message: "" };
    }

    setErrors(newErrors);

    // Check if any errors exist
    return !Object.values(newErrors).some((error) => error.error);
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
            name: { error: true, message: "Full name is required" },
          }));
        } else if (value.trim().length < 3) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Full name must be at least 3 characters",
            },
          }));
        } else if (!validateNoNumbers(value)) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Full name should not contain numbers",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            name: { error: false, message: "" },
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

      case "date_of_birth":
        if (value && !validateDate(value)) {
          setErrors((prev) => ({
            ...prev,
            date_of_birth: {
              error: true,
              message: "Please enter a valid date (MM/DD/YYYY)",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            date_of_birth: { error: false, message: "" },
          }));
        }
        break;

      case "phone_primary":
        // Updated to check if phone number contains only digits
        if (value && !validatePhoneNumber(value)) {
          setErrors((prev) => ({
            ...prev,
            phone_primary: {
              error: true,
              message: "Phone number should only contain numeric digits",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phone_primary: { error: false, message: "" },
          }));
        }
        break;

      case "state":
        if (value && !validateNoNumbers(value)) {
          setErrors((prev) => ({
            ...prev,
            state: { error: true, message: "State should not contain numbers" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            state: { error: false, message: "" },
          }));
        }
        break;
    }
  };

  // Handle input blur
  const handleBlur = (field: keyof TouchedFields, value: string): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof ValidationErrors, value);
  };

  // Handle form submission - Updated to use the API with country code conversion
  const handleSaveChanges = async (
    e: FormEvent<HTMLFormElement> | React.MouseEvent
  ): Promise<void> => {
    if (e) {
      e.preventDefault();
    }

    // Clear any existing messages
    clearMessage();

    // Mark all fields as touched
    const allTouched: TouchedFields = {
      name: true,
      email: true,
      date_of_birth: true,
      company_name: true,
      phone_primary: true,
      state: true,
      postal_code: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors in the form before submitting.");
      setMessageType('error');
      return;
    }

    if (isValid && token) {
      setIsSaving(true);

      try {
        // Convert date from MM/DD/YYYY to YYYY-MM-DD if exists
        let formattedDate: string | undefined = undefined;
        if (personalInfo.date_of_birth) {
          const parts = personalInfo.date_of_birth.split("/");
          if (parts.length === 3) {
            formattedDate = `${parts[2]}-${parts[0]}-${parts[1]}`;
          }
        }

        // Convert country code from alpha-2 to alpha-3 for API
        let countryCode: string | undefined = undefined;
        if (contactInfo.country?.value) {
          countryCode = countries.alpha2ToAlpha3(contactInfo.country.value);
        }

        // Prepare data for API based on the schema
        const profileData = {
          user_id: personalInfo.user_id,
          name: personalInfo.name,
          email: user?.email || "",
          phone_primary: contactInfo.phone_primary || "",
          address_line1: contactInfo.address_line1 || "",
          address_line2: contactInfo.address_line2 || "",
          city: contactInfo.city || "",
          state: contactInfo.state || "",
          postal_code: contactInfo.postal_code || "",
          country: countryCode || "",
        };

        // Send data to API
        const response = await updateUserProfile(profileData);

        if (!response) {
          throw new Error("Failed to update profile: No response from server");
        }

        setMessage("Profile updated successfully!");
        setMessageType('success');

        // Clear success message after 3 seconds
        setTimeout(() => {
          clearMessage();
        }, 3000);
      } catch (error) {
        console.error("Profile update error:", error);

        let errorMessage = "Failed to update profile. Please try again.";

        if (error instanceof Error) {
          if (error.message.toLowerCase().includes('network')) {
            errorMessage = "Network error. Please check your connection and try again.";
          } else if (error.message.toLowerCase().includes('validation')) {
            errorMessage = "Please check your information and try again.";
          } else if (error.message) {
            errorMessage = error.message;
          }
        }

        setMessage(errorMessage);
        setMessageType('error');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const hasLoadedRef = useRef(false);

  // Fetch user profile on component mount
  useEffect(() => {
    if (token && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      fetchUserProfile();
    }
  }, [token]);

  // Validate on initial load
  useEffect(() => {
    validateFields();
  }, []);

  // Function to handle phone number input - only allow digits and limit to 15 characters
  const handlePhoneNumberChange = (value: string) => {
    clearMessage(); // Clear any existing messages

    // Filter out non-numeric characters
    const numericValue = value.replace(/\D/g, "");

    // Limit to 15 digits
    const limitedValue = numericValue.slice(0, 15);

    setContactInfo({
      ...contactInfo,
      phone_primary: limitedValue,
    });

    if (touched.phone_primary) {
      validateField("phone_primary", limitedValue);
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
      </div>
    );
  };

  if (isLoading) {
    return (
      <RequireAuth>
        <div className="bg-white min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand mx-auto mb-4"></div>
            <p className="text-secondary-800">Loading profile information...</p>
          </div>
        </div>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <div className="bg-white min-h-screen">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-screen-lg px-4">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-label font-medium text-secondary-800 hover:text-[#0057c2]"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-label font-medium text-secondary-800">
              Profile Contact
            </span>
          </nav>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-h4 font-semibold text-secondary-900">
              Profile & Contact
            </h4>
            <CustomButton
              name={isSaving ? "Saving..." : "Save Changes"}
              onClick={(e) => handleSaveChanges(e)}
              color="white"
              loading={isSaving}
            />
          </div>
        </div>

        <div className="container mx-auto max-w-screen-lg px-4 pb-10">
          {/* Display message */}
          {renderMessage()}

          <form onSubmit={handleSaveChanges}>
            {/* Personal Information Section */}
            <div className="mb-8">
              <h2 className="text-body-lg font-medium text-secondary-900 mb-4">
                Personal Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CustomInput
                  label="Full Name"
                  id="name"
                  placeholder="Enter your full name"
                  value={personalInfo.name}
                  onChange={(value) => {
                    clearMessage(); // Clear messages on input
                    setPersonalInfo({
                      ...personalInfo,
                      name: value,
                    });
                    if (touched.name) {
                      validateField("name", value);
                    }
                  }}
                  onBlur={() => handleBlur("name", personalInfo.name)}
                  error={touched.name && errors.name.error}
                  helperText={touched.name ? errors.name.message : ""}
                />

                <div className="relative">
                  <CustomInput
                    label="Date of Birth (optional)"
                    id="date_of_birth"
                    placeholder="MM/DD/YYYY"
                    value={personalInfo.date_of_birth}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setPersonalInfo({
                        ...personalInfo,
                        date_of_birth: value,
                      });
                      if (touched.date_of_birth) {
                        validateField("date_of_birth", value);
                      }
                    }}
                    onBlur={() =>
                      handleBlur("date_of_birth", personalInfo.date_of_birth)
                    }
                    error={touched.date_of_birth && errors.date_of_birth.error}
                    helperText={
                      touched.date_of_birth ? errors.date_of_birth.message : ""
                    }
                  />
                  <span className="absolute right-3 top-5 text-gray-400 pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </span>
                </div>

                <CustomInput
                  label="Email"
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={personalInfo.email}
                  onChange={(value) => {
                    clearMessage(); // Clear messages on input
                    setPersonalInfo({
                      ...personalInfo,
                      email: value,
                    });
                    if (touched.email) {
                      validateField("email", value);
                    }
                  }}
                  onBlur={() => handleBlur("email", personalInfo.email)}
                  error={touched.email && errors.email.error}
                  helperText={touched.email ? errors.email.message : ""}
                  required
                  disabled={true}
                />

                <CustomInput
                  label="Company or Organization"
                  id="company_name"
                  placeholder="Enter your company name"
                  value={personalInfo.company_name}
                  onChange={(value) => {
                    clearMessage(); // Clear messages on input
                    setPersonalInfo({
                      ...personalInfo,
                      company_name: value,
                    });
                  }}
                  onBlur={() =>
                    handleBlur("company_name", personalInfo.company_name)
                  }
                  error={touched.company_name && errors.company_name.error}
                  helperText={
                    touched.company_name ? errors.company_name.message : ""
                  }
                  required
                />
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="mb-8">
              <h2 className="text-body-lg font-medium text-secondary-900 mb-4">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {/* Phone Number (full width on one line) - Updated to only accept numbers */}
                <CustomInput
                  label="Phone Number (optional)"
                  id="phone_primary"
                  placeholder="Enter your phone number"
                  value={contactInfo.phone_primary}
                  onChange={handlePhoneNumberChange}
                  onBlur={() =>
                    handleBlur("phone_primary", contactInfo.phone_primary)
                  }
                  error={touched.phone_primary && errors.phone_primary.error}
                  helperText={
                    touched.phone_primary ? errors.phone_primary.message : ""
                  }
                  type="tel"
                  maxLength={15}
                />

                {/* Address fields (on their own line) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CustomInput
                    label="Address Line 1"
                    id="address_line1"
                    placeholder="Enter Street name and number"
                    value={contactInfo.address_line1}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setContactInfo({
                        ...contactInfo,
                        address_line1: value,
                      });
                    }}
                  />

                  <CustomInput
                    label="Address Line 2 (optional)"
                    id="address_line2"
                    placeholder="Apt, Suite, Unit, etc. (optional)"
                    value={contactInfo.address_line2}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setContactInfo({
                        ...contactInfo,
                        address_line2: value,
                      });
                    }}
                  />
                </div>

                {/* City and State fields (on first line of location) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CustomInput
                    label="City"
                    id="city"
                    placeholder="Enter your city"
                    value={contactInfo.city}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setContactInfo({ ...contactInfo, city: value });
                    }}
                  />

                  <CustomInput
                    label="State"
                    id="state"
                    placeholder="Enter your state"
                    value={contactInfo.state}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setContactInfo({
                        ...contactInfo,
                        state: value,
                      });
                      if (touched.state) {
                        validateField("state", value);
                      }
                    }}
                    onBlur={() => handleBlur("state", contactInfo.state)}
                    error={touched.state && errors.state.error}
                    helperText={touched.state ? errors.state.message : ""}
                  />
                </div>

                {/* ZIP Code and Country fields (on second line of location) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CustomInput
                    label="ZIP Code"
                    id="postal_code"
                    placeholder="Enter ZIP code"
                    value={contactInfo.postal_code}
                    onChange={(value) => {
                      clearMessage(); // Clear messages on input
                      setContactInfo({
                        ...contactInfo,
                        postal_code: value,
                      });
                    }}
                  />

                  <div className="flex flex-col">
                    <Select
                      id="country"
                      options={countryOptions}
                      value={contactInfo.country}
                      onChange={(selectedOption) => {
                        clearMessage(); // Clear messages on input
                        setContactInfo({
                          ...contactInfo,
                          country: selectedOption as CountryOption,
                        });
                      }}
                      placeholder="Select your country"
                      className="react-select-container"
                      classNamePrefix="react-select"
                      styles={{
                        control: (base: any) => ({
                          ...base,
                          backgroundColor: "white",
                          borderColor: "#D1D5DB",
                          borderRadius: "0.375rem",
                          height: "56px",
                          boxShadow: "none",
                          "&:hover": {
                            borderColor: "#9CA3AF",
                          },
                        }),
                        menu: (base: any) => ({
                          ...base,
                          zIndex: 9999,
                          boxShadow:
                            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                        }),
                        menuPortal: (base: any) => ({
                          ...base,
                          zIndex: 9999,
                        }),
                        option: (base: any, state: any) => ({
                          ...base,
                          backgroundColor: state.isSelected
                            ? "#EFF6FF"
                            : state.isFocused
                              ? "#F9FAFB"
                              : "white",
                          color: state.isSelected ? "#1E40AF" : "#4B5563",
                          "&:active": {
                            backgroundColor: "#EFF6FF",
                          },
                          fontSize: "0.875rem",
                          padding: "0.5rem 1rem",
                        }),
                        container: (base: any) => ({
                          ...base,
                          fontSize: "0.875rem",
                        }),
                        valueContainer: (base: any) => ({
                          ...base,
                          padding: "0 8px",
                        }),
                        dropdownIndicator: (base: any) => ({
                          ...base,
                          padding: "0 8px",
                        }),
                        indicatorSeparator: () => ({
                          display: "none",
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </RequireAuth>
  );
}