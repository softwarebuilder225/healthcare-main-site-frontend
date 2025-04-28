"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import { useAuth } from "@/components/Contexts/AuthContext";
import Link from "next/link";
import { useState, useEffect, FormEvent, useMemo, useRef } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";
import { ToastContainer, toast } from "react-toastify";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

// Initialize the countries library
countries.registerLocale(en);

// Define our error state interface
interface ErrorState {
  error: boolean;
  message: string;
}

// Define our validation errors interface
interface ValidationErrors {
  name: ErrorState;
  email: ErrorState;
  dateOfBirth: ErrorState;
  company: ErrorState;
  phoneNumber: ErrorState;
  state: ErrorState;
  zipCode: ErrorState;
}

// Define our touched fields interface
interface TouchedFields {
  name: boolean;
  email: boolean;
  dateOfBirth: boolean;
  company: boolean;
  phoneNumber: boolean;
  state: boolean;
  zipCode: boolean;
}

interface User {
  id?: string;
  user_id?: string;
  name: string;
  email: string;
  dateOfBirth?: string; // Optional
  company?: string; // Optional
}

// Define interfaces for our state objects
interface PersonalInfo {
  user_id: string;
  name: string;
  email: string;
  dateOfBirth: string;
  company: string;
}

// Add country option interface
interface CountryOption {
  label: string;
  value: string;
}

interface ContactInfo {
  phoneNumber: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipCode: string;
  country: CountryOption | null;
}

// Define the complete user profile interface that matches the API response
interface UserProfile {
  user_id: string | number;
  name: string;
  email: string;
  dateOfBirth?: string;
  company?: string;
  phoneNumber?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export default function AccountProfileContactPage() {
  const { user, token } = useAuth();

  // Function to map User to PersonalInfo
  const mapUserToPersonalInfo = (user: User | null): PersonalInfo => {
    return {
      user_id: user?.user_id || user?.id || "",
      name: user?.name || "",
      email: user?.email || "",
      dateOfBirth: user?.dateOfBirth || "",
      company: user?.company || "",
    };
  };

  // Use the mapping function to initialize personalInfo
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(
    mapUserToPersonalInfo(user)
  );

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    phoneNumber: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    zipCode: "",
    country: null,
  });

  // Add loading states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Get country options using countryList
  const countryOptions = useMemo(() => countryList().getData(), []);

  // Validation errors state
  const [errors, setErrors] = useState<ValidationErrors>({
    name: { error: false, message: "" },
    email: { error: false, message: "" },
    dateOfBirth: { error: false, message: "" },
    company: { error: false, message: "" },
    phoneNumber: { error: false, message: "" },
    state: { error: false, message: "" },
    zipCode: { error: false, message: "" },
  });

  // Touched fields tracking
  const [touched, setTouched] = useState<TouchedFields>({
    name: false,
    email: false,
    dateOfBirth: false,
    company: false,
    phoneNumber: false,
    state: false,
    zipCode: false,
  });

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
    try {
      const response = await fetch("/api/user/profile", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch profile data");
      }

      const result = await response.json();

      // Handle the response structure with data property
      const data = result.data || {};

      // Extract user data, handling the specific response format
      const userData: Partial<UserProfile> = {
        user_id: data.user_id || "",
        name: data.name || "",
        email: user?.email || "",
        dateOfBirth: data.date_of_birth || "",
        company: data.company_name || "",
        phoneNumber: data.phone_primary || "",
        address1: data.address_line1 || "",
        address2: data.address_line2 || "",
        city: data.city || "",
        state: data.state || "",
        zipCode: data.postal_code || "",
        country: data.country || "",
      };

      // Update personal info
      setPersonalInfo({
        user_id: userData.user_id?.toString() || "",
        name: userData.name || "",
        email: userData.email || "",
        dateOfBirth: userData.dateOfBirth
          ? formatDateForDisplay(userData.dateOfBirth)
          : "",
        company: userData.company || "",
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
        phoneNumber: userData.phoneNumber || "",
        address1: userData.address1 || "",
        address2: userData.address2 || "",
        city: userData.city || "",
        state: userData.state || "",
        zipCode: userData.zipCode || "",
        country: countryObject,
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      toast.error(
        "Could not load profile information. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validate phone number format - Updated to handle empty values
  const validatePhoneNumber = (phone: string): boolean => {
    // Skip validation if the field is empty
    if (!phone || phone.trim() === "") {
      return true;
    }

    // Accept formats like (555) 123-4567, 555-123-4567, or 5551234567
    const re = /^(\(\d{3}\)|\d{3})[-\s]?\d{3}[-\s]?\d{4}$/;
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

  // Validate ZIP code format
  const validateZipCode = (zip: string): boolean => {
    const re = /^\d{5}(-\d{4})?$/;
    return re.test(zip);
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
    if (personalInfo.dateOfBirth && !validateDate(personalInfo.dateOfBirth)) {
      newErrors.dateOfBirth = {
        error: true,
        message: "Please enter a valid date (MM/DD/YYYY)",
      };
    } else {
      newErrors.dateOfBirth = { error: false, message: "" };
    }

    // Phone Number validation - Modified to only validate if not empty
    if (
      contactInfo.phoneNumber &&
      !validatePhoneNumber(contactInfo.phoneNumber)
    ) {
      newErrors.phoneNumber = {
        error: true,
        message: "Please enter a valid phone number",
      };
    } else {
      newErrors.phoneNumber = { error: false, message: "" };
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

    // ZIP Code validation
    if (contactInfo.zipCode && !validateZipCode(contactInfo.zipCode)) {
      newErrors.zipCode = {
        error: true,
        message: "Please enter a valid ZIP code",
      };
    } else {
      newErrors.zipCode = { error: false, message: "" };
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

      case "dateOfBirth":
        if (value && !validateDate(value)) {
          setErrors((prev) => ({
            ...prev,
            dateOfBirth: {
              error: true,
              message: "Please enter a valid date (MM/DD/YYYY)",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            dateOfBirth: { error: false, message: "" },
          }));
        }
        break;

      case "phoneNumber":
        // Updated to check if value exists before validating
        if (value && !validatePhoneNumber(value)) {
          setErrors((prev) => ({
            ...prev,
            phoneNumber: {
              error: true,
              message: "Please enter a valid phone number",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phoneNumber: { error: false, message: "" },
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

      case "zipCode":
        if (value && !validateZipCode(value)) {
          setErrors((prev) => ({
            ...prev,
            zipCode: { error: true, message: "Please enter a valid ZIP code" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            zipCode: { error: false, message: "" },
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

    // Mark all fields as touched
    const allTouched: TouchedFields = {
      name: true,
      email: true,
      dateOfBirth: true,
      company: true,
      phoneNumber: true,
      state: true,
      zipCode: true,
    };
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (isValid && token) {
      setIsSaving(true);

      try {
        // Convert date from MM/DD/YYYY to YYYY-MM-DD if exists
        let formattedDate: string | undefined = undefined;
        if (personalInfo.dateOfBirth) {
          const parts = personalInfo.dateOfBirth.split("/");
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
          user_id: parseInt(personalInfo.user_id) || 0,
          name: personalInfo.name,
          date_of_birth: formattedDate,
          company_name: personalInfo.company || undefined,
          phone_primary: contactInfo.phoneNumber || undefined,
          address_line1: contactInfo.address1 || undefined,
          address_line2: contactInfo.address2 || undefined,
          city: contactInfo.city || undefined,
          state: contactInfo.state || undefined,
          postal_code: contactInfo.zipCode || undefined,
          country: countryCode,
        };
        // Send data to API
        const response = await fetch("/api/user/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(profileData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("API error response:", errorData);
          throw new Error(
            errorData.message || errorData.detail || "Failed to update profile"
          );
        }

        const result = await response.json();
        toast.success(result.message || "Profile updated successfully!");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to update profile. Please try again."
        );
      } finally {
        setIsSaving(false);
      }
    } else {
      toast.error("Please correct the errors in the form before submitting.");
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
              className="text-label font-medium text-secondary-800 hover:text-brand"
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

        <form
          onSubmit={handleSaveChanges}
          className="container mx-auto max-w-screen-lg px-4 pb-10"
        >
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
                  id="dateOfBirth"
                  placeholder="MM/DD/YYYY"
                  value={personalInfo.dateOfBirth}
                  onChange={(value) => {
                    setPersonalInfo({
                      ...personalInfo,
                      dateOfBirth: value,
                    });
                    if (touched.dateOfBirth) {
                      validateField("dateOfBirth", value);
                    }
                  }}
                  onBlur={() =>
                    handleBlur("dateOfBirth", personalInfo.dateOfBirth)
                  }
                  error={touched.dateOfBirth && errors.dateOfBirth.error}
                  helperText={
                    touched.dateOfBirth ? errors.dateOfBirth.message : ""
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
              />

              <CustomInput
                label="Company or Organization"
                id="company"
                placeholder="Enter your company name"
                value={personalInfo.company}
                onChange={(value) =>
                  setPersonalInfo({
                    ...personalInfo,
                    company: value,
                  })
                }
                onBlur={() => handleBlur("company", personalInfo.company)}
                error={touched.company && errors.company.error}
                helperText={touched.company ? errors.company.message : ""}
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
              {/* Phone Number (full width on one line) */}
              <CustomInput
                label="Phone Number (optional)"
                id="phoneNumber"
                placeholder="Enter your phone number"
                value={contactInfo.phoneNumber}
                onChange={(value) => {
                  setContactInfo({
                    ...contactInfo,
                    phoneNumber: value,
                  });
                  if (touched.phoneNumber) {
                    validateField("phoneNumber", value);
                  }
                }}
                onBlur={() =>
                  handleBlur("phoneNumber", contactInfo.phoneNumber)
                }
                error={touched.phoneNumber && errors.phoneNumber.error}
                helperText={
                  touched.phoneNumber ? errors.phoneNumber.message : ""
                }
              />

              {/* Address fields (on their own line) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CustomInput
                  label="Address Line 1"
                  id="address1"
                  placeholder="Enter Street name and number"
                  value={contactInfo.address1}
                  onChange={(value) =>
                    setContactInfo({
                      ...contactInfo,
                      address1: value,
                    })
                  }
                />

                <CustomInput
                  label="Address Line 2 (optional)"
                  id="address2"
                  placeholder="Apt, Suite, Unit, etc. (optional)"
                  value={contactInfo.address2}
                  onChange={(value) =>
                    setContactInfo({
                      ...contactInfo,
                      address2: value,
                    })
                  }
                />
              </div>

              {/* City and State fields (on first line of location) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CustomInput
                  label="City"
                  id="city"
                  placeholder="Enter your city"
                  value={contactInfo.city}
                  onChange={(value) =>
                    setContactInfo({ ...contactInfo, city: value })
                  }
                />

                <CustomInput
                  label="State"
                  id="state"
                  placeholder="Enter your state"
                  value={contactInfo.state}
                  onChange={(value) => {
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
                  id="zipCode"
                  placeholder="Enter ZIP code"
                  value={contactInfo.zipCode}
                  onChange={(value) => {
                    setContactInfo({
                      ...contactInfo,
                      zipCode: value,
                    });
                    if (touched.zipCode) {
                      validateField("zipCode", value);
                    }
                  }}
                  onBlur={() => handleBlur("zipCode", contactInfo.zipCode)}
                  error={touched.zipCode && errors.zipCode.error}
                  helperText={touched.zipCode ? errors.zipCode.message : ""}
                />

                <div className="flex flex-col">
                  <Select
                    id="country"
                    options={countryOptions}
                    value={contactInfo.country}
                    onChange={(selectedOption) =>
                      setContactInfo({
                        ...contactInfo,
                        country: selectedOption as CountryOption,
                      })
                    }
                    placeholder="Select your country"
                    className="react-select-container"
                    classNamePrefix="react-select"
                    styles={{
                      control: (baseStyles, state) => ({
                        ...baseStyles,
                        height: "56px",
                        borderRadius: "8px",
                        borderWidth:
                          state.isFocused || state.menuIsOpen
                            ? "0.25px"
                            : "0.5px",
                        boxShadow: state.isFocused
                          ? "0 0 0 1px #111"
                          : baseStyles.boxShadow,
                        borderColor: state.isFocused ? "#111" : "#c4c4c4",
                        "&:hover": {
                          borderColor: state.isFocused ? "#111" : "#c4c4c4",
                          borderWidth: state.menuIsOpen ? "0.25px" : "0.5px",
                        },
                      }),
                      valueContainer: (baseStyles) => ({
                        ...baseStyles,
                        height: "56px",
                        padding: "0 16px",
                        display: "flex",
                        alignItems: "center",
                      }),
                      placeholder: (baseStyles) => ({
                        ...baseStyles,
                        color: "#717171",
                        fontSize: "14px",
                        lineHeight: "130%",
                      }),
                      indicatorsContainer: (baseStyles) => ({
                        ...baseStyles,
                        height: "56px",
                      }),
                      menu: (baseStyles) => ({
                        ...baseStyles,
                        borderRadius: "8px",
                        overflow: "hidden",
                        marginTop: "4px",
                      }),
                      menuList: (baseStyles) => ({
                        ...baseStyles,
                        padding: "4px 0",
                        maxHeight: "200px",
                      }),
                      option: (baseStyles, state) => ({
                        ...baseStyles,
                        backgroundColor: state.isSelected
                          ? "#111"
                          : state.isFocused
                          ? "rgba(0, 0, 0, 0.05)"
                          : "transparent",
                        color: state.isSelected ? "white" : "#333",
                        cursor: "pointer",
                        padding: "10px 16px",
                      }),
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
      <ToastContainer position="bottom-right" autoClose={5000} limit={3} />
    </RequireAuth>
  );
}
