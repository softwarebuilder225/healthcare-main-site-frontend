"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  DownOutlined,
  RightOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from "@ant-design/icons";

import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import { useAuth } from "@/components/Contexts/AuthContext";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import MainCard from "@/components/ui/MainCard";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/SharedComponent/MessageBanner";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";
import { getUserProfile, updateUserProfile } from "@/app/api/user/profile";
import { changePassword, setPassword } from "@/app/api/user/password";
import { PersonalInfoFormData } from "@/types/user";

// Initialize the countries library
countries.registerLocale(en);

type FormValidationErrors = {
  [K in keyof PersonalInfoFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof PersonalInfoFormData]: boolean;
};

const initialProfile: PersonalInfoFormData = {
  name: "",
  email: "",
  company_name: "",
  date_of_birth: "",
  phone_primary: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
};

const initialErrors: FormValidationErrors = {
  name: { error: false, message: "" },
  email: { error: false, message: "" },
  company_name: { error: false, message: "" },
  date_of_birth: { error: false, message: "" },
  phone_primary: { error: false, message: "" },
  address_line1: { error: false, message: "" },
  address_line2: { error: false, message: "" },
  city: { error: false, message: "" },
  state: { error: false, message: "" },
  postal_code: { error: false, message: "" },
  country: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  name: false,
  email: false,
  company_name: false,
  date_of_birth: false,
  phone_primary: false,
  address_line1: false,
  address_line2: false,
  city: false,
  state: false,
  postal_code: false,
  country: false,
};

export default function UserSettingsPage() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState(initialProfile);
  const [showAddress, setShowAddress] = useState(false);
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  // Form data and validation states
  const [formData, setFormData] =
    useState<PersonalInfoFormData>(initialProfile);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordUpdating, setIsPasswordUpdating] = useState(false);

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Message state
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Calculate dynamic date limits based on age constraints
  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();

    // Max date: 18 years ago (for minimum age requirement)
    const maxDate = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    );

    // Min date: 120 years ago (for maximum age limit)
    const minDate = new Date(
      today.getFullYear() - 120,
      today.getMonth(),
      today.getDate()
    );

    return {
      minDate: minDate.toISOString().split("T")[0],
      maxDate: maxDate.toISOString().split("T")[0],
    };
  }, []);

  // Track if we've already fetched the user profile to prevent duplicate calls
  const hasFetchedProfile = useRef(false);

  // Determine if user should see "Set Password" instead of "Change Password"
  const shouldShowSetPassword =
    user?.has_password === false && user?.provider === "google";

  // Get country options and conversion functions
  const countryOptions = useMemo(() => {
    return countryList()
      .getData()
      .map((country) => ({
        value: countries.alpha2ToAlpha3(country.value), // Convert to 3-letter code
        label: country.label,
        alpha2: country.value,
      }));
  }, []);

  // Helper function to get country name from 3-letter code
  const getCountryName = (countryCode: string | null | undefined): string => {
    if (!countryCode) return "";
    const country = countryOptions.find(
      (option) => option.value === countryCode
    );
    return country ? country.label : countryCode;
  };

  // Clear messages when user interacts with forms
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

  // Validate phone format
  const validatePhone = (phone: string): boolean => {
    if (!phone) return true; // Optional field
    return /^(\+)?\d{1,17}$/.test(phone);
  };

  // Validate country format
  const validateCountry = (country: string): boolean => {
    if (!country) return false; // Required field
    return /^[A-Z]{3}$/.test(country.toUpperCase());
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
            name: { error: true, message: "Full Name is required" },
          }));
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must be at least 2 characters",
            },
          }));
        } else if (value.trim().length > 50) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must not exceed 50 characters",
            },
          }));
        } else if (!/^[a-zA-Z\s'-]+$/.test(value)) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message:
                "Name can only contain letters, spaces, hyphens, and apostrophes",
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
              message: "Must be a valid email address",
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
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            date_of_birth: {
              error: true,
              message: "Date of Birth is required",
            },
          }));
        } else {
          // Parse the date value (YYYY-MM-DD format from date input)
          const dateParts = value.split("-");
          if (dateParts.length !== 3) {
            setErrors((prev) => ({
              ...prev,
              date_of_birth: {
                error: true,
                message: "Please enter a valid date",
              },
            }));
            return;
          }

          const year = parseInt(dateParts[0]);
          const month = parseInt(dateParts[1]) - 1; // Month is 0-indexed in Date constructor
          const day = parseInt(dateParts[2]);

          const selectedDate = new Date(year, month, day);
          const today = new Date();

          // Check if date is in the future
          if (selectedDate > today) {
            setErrors((prev) => ({
              ...prev,
              date_of_birth: {
                error: true,
                message: "Date of birth cannot be in the future",
              },
            }));
          } else {
            // Calculate age more precisely
            let age = today.getFullYear() - selectedDate.getFullYear();
            const monthDifference = today.getMonth() - selectedDate.getMonth();

            // Adjust age if birthday hasn't occurred this year
            if (
              monthDifference < 0 ||
              (monthDifference === 0 &&
                today.getDate() < selectedDate.getDate())
            ) {
              age--;
            }

            // Check if user is at least 18 years old
            if (age < 18) {
              setErrors((prev) => ({
                ...prev,
                date_of_birth: {
                  error: true,
                  message: "User must be at least 18 years old",
                },
              }));
            }
            // Check if age is reasonable (not older than 120)
            else if (age > 120) {
              setErrors((prev) => ({
                ...prev,
                date_of_birth: {
                  error: true,
                  message: "Please enter a valid date of birth",
                },
              }));
            } else {
              setErrors((prev) => ({
                ...prev,
                date_of_birth: { error: false, message: "" },
              }));
            }
          }
        }
        break;

      case "country":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            country: { error: true, message: "Country is required" },
          }));
        } else if (!validateCountry(value)) {
          setErrors((prev) => ({
            ...prev,
            country: {
              error: true,
              message:
                "Country must be a valid 3-letter ISO code (e.g., USA, GBR, FRA)",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            country: { error: false, message: "" },
          }));
        }
        break;

      case "phone_primary":
        if (value && !validatePhone(value)) {
          setErrors((prev) => ({
            ...prev,
            phone_primary: {
              error: true,
              message:
                "Phone must start with optional + and contain 1-17 digits",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phone_primary: { error: false, message: "" },
          }));
        }
        break;

      case "company_name":
        if (value && value.trim().length > 150) {
          setErrors((prev) => ({
            ...prev,
            company_name: {
              error: true,
              message: "Company name must not exceed 150 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            company_name: { error: false, message: "" },
          }));
        }
        break;

      case "address_line1":
        if (value && value.trim().length > 150) {
          setErrors((prev) => ({
            ...prev,
            address_line1: {
              error: true,
              message: "Address line 1 must not exceed 150 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            address_line1: { error: false, message: "" },
          }));
        }
        break;

      case "address_line2":
        if (value && value.trim().length > 150) {
          setErrors((prev) => ({
            ...prev,
            address_line2: {
              error: true,
              message: "Address line 2 must not exceed 150 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            address_line2: { error: false, message: "" },
          }));
        }
        break;

      case "city":
        if (value && value.trim().length > 50) {
          setErrors((prev) => ({
            ...prev,
            city: {
              error: true,
              message: "City must not exceed 50 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            city: { error: false, message: "" },
          }));
        }
        break;

      case "state":
        if (value && value.trim().length > 50) {
          setErrors((prev) => ({
            ...prev,
            state: {
              error: true,
              message: "State must not exceed 50 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            state: { error: false, message: "" },
          }));
        }
        break;

      case "postal_code":
        if (value && value.trim().length > 50) {
          setErrors((prev) => ({
            ...prev,
            postal_code: {
              error: true,
              message: "Postal code must not exceed 50 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            postal_code: { error: false, message: "" },
          }));
        }
        break;

      default:
        // For any other fields without specific validation
        setErrors((prev) => ({
          ...prev,
          [field]: { error: false, message: "" },
        }));
        break;
    }
  };

  // Run validation on all fields and return if form is valid
  const validateFields = (): boolean => {
    // Validate each field
    const fieldsToValidate = Object.keys(
      formData
    ) as (keyof FormValidationErrors)[];

    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field]);
    });

    // Check if form is valid based on current values
    const nameValid =
      Boolean(formData.name.trim()) &&
      formData.name.trim().length >= 2 &&
      formData.name.trim().length <= 50 &&
      /^[a-zA-Z\s'-]+$/.test(formData.name);

    const emailValid =
      Boolean(formData.email.trim()) && validateEmail(formData.email);

    const dateOfBirthValid =
      Boolean(formData.date_of_birth.trim()) &&
      (() => {
        // Parse the date value (YYYY-MM-DD format from date input)
        const dateParts = formData.date_of_birth.split("-");
        if (dateParts.length !== 3) {
          return false;
        }

        const year = parseInt(dateParts[0]);
        const month = parseInt(dateParts[1]) - 1; // Month is 0-indexed in Date constructor
        const day = parseInt(dateParts[2]);

        const selectedDate = new Date(year, month, day);
        const today = new Date();

        // Check if date is in the future
        if (selectedDate > today) {
          return false;
        }

        // Calculate age
        let age = today.getFullYear() - selectedDate.getFullYear();
        const monthDifference = today.getMonth() - selectedDate.getMonth();

        // Adjust age if birthday hasn't occurred this year
        if (
          monthDifference < 0 ||
          (monthDifference === 0 && today.getDate() < selectedDate.getDate())
        ) {
          age--;
        }

        // Check age constraints (18-120)
        return age >= 18 && age <= 120;
      })();

    const countryValid =
      Boolean(formData.country.trim()) && validateCountry(formData.country);

    const phoneValid =
      !formData.phone_primary || validatePhone(formData.phone_primary);

    // Additional validations for optional fields with length limits
    const companyNameValid =
      !formData.company_name || formData.company_name.trim().length <= 150;
    const addressLine1Valid =
      !formData.address_line1 || formData.address_line1.trim().length <= 150;
    const addressLine2Valid =
      !formData.address_line2 || formData.address_line2.trim().length <= 150;
    const cityValid = !formData.city || formData.city.trim().length <= 50;
    const stateValid = !formData.state || formData.state.trim().length <= 50;
    const postalCodeValid =
      !formData.postal_code || formData.postal_code.trim().length <= 50;

    return (
      nameValid &&
      emailValid &&
      dateOfBirthValid &&
      countryValid &&
      phoneValid &&
      companyNameValid &&
      addressLine1Valid &&
      addressLine2Valid &&
      cityValid &&
      stateValid &&
      postalCodeValid
    );
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (
    field: keyof PersonalInfoFormData,
    value: string
  ): void => {
    // Transform country to uppercase if it's the country field
    const transformedValue =
      field === "country" && value ? value.toUpperCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    // For required fields, validate immediately to provide instant feedback
    const requiredFields = ["name", "email", "date_of_birth", "country"];
    if (requiredFields.includes(field) || touched[field]) {
      // Mark the field as touched so error messages can display
      if (requiredFields.includes(field)) {
        setTouched((prev) => ({ ...prev, [field]: true }));
      }
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  // Check if form has changes
  const hasFormChanges = (): boolean => {
    return Object.keys(formData).some((key) => {
      const field = key as keyof PersonalInfoFormData;
      return (formData[field] || "") !== (profile[field] || "");
    });
  };

  useEffect(() => {
    if (profile) {
      updateUser({
        ...user,
        name: profile.name,
      });
    }
  }, [profile]);

  // Optimized effect - only depends on user.id and tracks if already fetched
  useEffect(() => {
    const fetchData = async () => {
      // Only fetch if we have a user ID and haven't fetched before
      if (user?.id && !hasFetchedProfile.current) {
        setLoading(true);
        hasFetchedProfile.current = true; // Mark as fetched to prevent duplicate calls

        try {
          await fetchUser();
        } catch (error) {
          console.log("Error initializing data: " + error);
          hasFetchedProfile.current = false; // Reset on error to allow retry
        } finally {
          setLoading(false);
        }
      } else if (!user?.id) {
        // Reset if user is logged out
        hasFetchedProfile.current = false;
        setProfile(initialProfile);
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id]); // Only depend on user ID, not the entire user object

  const fetchUser = async () => {
    if (user?.id) {
      try {
        const responseData = await getUserProfile({ user_id: user?.id });
        const updatedProfile = { ...user, ...responseData };
        setProfile(updatedProfile);
      } catch (err: any) {
        const errorMessage =
          err?.message ||
          "Failed to fetch user profile. Please refresh the page to try again.";
        setMessage(errorMessage);
        setMessageType("error");
        throw err; // Re-throw to handle in the calling effect
      }
    }
  };

  // Keep form in sync with profile when not editing
  useEffect(() => {
    if (!editMode) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
        company_name: profile.company_name || "",
        date_of_birth: profile.date_of_birth || "",
        phone_primary: profile.phone_primary || "",
        address_line1: profile.address_line1 || "",
        address_line2: profile.address_line2 || "",
        city: profile.city || "",
        state: profile.state || "",
        postal_code: profile.postal_code || "",
        country: profile.country || "",
      });
      setErrors(initialErrors);
      setTouched(initialTouched);
    }
  }, [profile, editMode]);

  // Enter edit mode: initialize form with profile
  const handleEditToggle = () => {
    clearMessage(); // Clear any existing messages
    setEditMode(true);
    setShowAddress(true);
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
      company_name: profile.company_name || "",
      date_of_birth: profile.date_of_birth || "",
      phone_primary: profile.phone_primary || "",
      address_line1: profile.address_line1 || "",
      address_line2: profile.address_line2 || "",
      city: profile.city || "",
      state: profile.state || "",
      postal_code: profile.postal_code || "",
      country: profile.country || "",
    });
    setErrors(initialErrors);
    setTouched(initialTouched);
  };

  // Cancel edit: discard changes
  const handleCancelEdit = () => {
    clearMessage(); // Clear any existing messages
    setEditMode(false);
    setShowAddress(false);
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
      company_name: profile.company_name || "",
      date_of_birth: profile.date_of_birth || "",
      phone_primary: profile.phone_primary || "",
      address_line1: profile.address_line1 || "",
      address_line2: profile.address_line2 || "",
      city: profile.city || "",
      state: profile.state || "",
      postal_code: profile.postal_code || "",
      country: profile.country || "",
    });
    setErrors(initialErrors);
    setTouched(initialTouched);
  };

  // Save: update profile and exit edit mode
  const handleSavePersonalInfo = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = Object.keys(formData).reduce(
      (acc, key) => ({
        ...acc,
        [key]: true,
      }),
      {} as FormTouchedFields
    );
    setTouched(allTouched);

    // Validate all fields
    const isValid = validateFields();

    if (!isValid) {
      setMessage("Please correct the errors below and try again.");
      setMessageType("error");
      return;
    }

    try {
      setIsProfileUpdating(true);
      clearMessage(); // Clear any existing messages

      if (user?.id) {
        await updateUserProfile({
          user_id: user?.id,
          name: formData.name,
          email: formData.email,
          company_name: formData.company_name || "",
          date_of_birth: formData.date_of_birth || "",
          phone_primary: formData.phone_primary || "",
          address_line1: formData.address_line1 || "",
          address_line2: formData.address_line2 || "",
          city: formData.city || "",
          state: formData.state || "",
          postal_code: formData.postal_code || "",
          country: formData.country || "",
        });

        setProfile((prev) => ({
          ...prev,
          ...formData,
        }));

        setEditMode(false);
        setShowAddress(false);

        setMessage("Profile updated successfully!");
        setMessageType("success");

        // Clear success message after 3 seconds
        setTimeout(() => {
          clearMessage();
        }, 3000);
      }
    } catch (err: any) {
      let errorMessage =
        err.message || "Failed to update profile. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setIsProfileUpdating(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        clearMessage(); // Clear any existing messages

        await changePassword({
          current_password: currentPassword,
          new_password: newPassword,
        });

        setMessage("Password updated successfully!");
        setMessageType("success");

        // Clear password fields after successful update
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        // Clear success message after 3 seconds
        setTimeout(() => {
          clearMessage();
        }, 3000);
      } catch (err: any) {
        let errorMessage =
          err.message || "Failed to update password. Please try again.";

        setMessage(errorMessage);
        setMessageType("error");
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  const handleSetPassword = async () => {
    if (user?.id) {
      try {
        setIsPasswordUpdating(true);
        clearMessage(); // Clear any existing messages

        await setPassword({
          new_password: newPassword,
        });

        setMessage(
          "Password set successfully! You can now login with email and password."
        );
        setMessageType("success");

        // Clear password fields after successful update
        setNewPassword("");
        setConfirmPassword("");
        updateUser({ has_password: true });

        // Clear success message after 5 seconds (longer for this important message)
        setTimeout(() => {
          clearMessage();
        }, 5000);
      } catch (err: any) {
        let errorMessage = "Failed to set password. Please try again.";

        if (err?.message) {
          if (err.message.toLowerCase().includes("network")) {
            errorMessage =
              "Network error. Please check your connection and try again.";
          } else {
            errorMessage = err.message;
          }
        }

        setMessage(errorMessage);
        setMessageType("error");
      } finally {
        setIsPasswordUpdating(false);
      }
    }
  };

  // Handle input changes for password fields to clear messages
  const handlePasswordInputChange = (
    field: "current" | "new" | "confirm",
    value: string
  ) => {
    clearMessage(); // Clear messages when user starts typing

    switch (field) {
      case "current":
        setCurrentPassword(value);
        break;
      case "new":
        setNewPassword(value);
        break;
      case "confirm":
        setConfirmPassword(value);
        break;
    }
  };

  // Address info section
  const AddressInfo = editMode ? (
    <div className="grid grid-cols-1 gap-4 mt-4">
      <div className="flex flex-col gap-4">
        <TextField
          label="Address Line 1"
          fullWidth
          value={formData.address_line1}
          onChange={(e) => handleChange("address_line1", e.target.value)}
          onBlur={() => handleBlur("address_line1")}
          error={touched.address_line1 && errors.address_line1.error}
          helperText={touched.address_line1 ? errors.address_line1.message : ""}
        />
        <TextField
          label="Address Line 2"
          fullWidth
          value={formData.address_line2}
          onChange={(e) => handleChange("address_line2", e.target.value)}
          onBlur={() => handleBlur("address_line2")}
          error={touched.address_line2 && errors.address_line2.error}
          helperText={touched.address_line2 ? errors.address_line2.message : ""}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="City"
          fullWidth
          value={formData.city}
          onChange={(e) => handleChange("city", e.target.value)}
          onBlur={() => handleBlur("city")}
          error={touched.city && errors.city.error}
          helperText={touched.city ? errors.city.message : ""}
        />
        <TextField
          label="State"
          fullWidth
          value={formData.state}
          onChange={(e) => handleChange("state", e.target.value)}
          onBlur={() => handleBlur("state")}
          error={touched.state && errors.state.error}
          helperText={touched.state ? errors.state.message : ""}
        />
        <TextField
          label="Postal Code"
          fullWidth
          value={formData.postal_code}
          onChange={(e) => handleChange("postal_code", e.target.value)}
          onBlur={() => handleBlur("postal_code")}
          error={touched.postal_code && errors.postal_code.error}
          helperText={touched.postal_code ? errors.postal_code.message : ""}
        />
        <CountrySelect
          label="Country"
          value={formData.country || ""}
          onChange={(selectedValue) => handleChange("country", selectedValue)}
          onBlur={() => handleBlur("country")}
          error={touched.country && errors.country.error}
          helperText={touched.country ? errors.country.message : ""}
        />
      </div>
    </div>
  ) : (
    <div className="grid grid-cols-1 gap-4 mt-4">
      <div className="flex flex-col gap-4">
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 1
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300 break-words">
            {profile.address_line1 || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Address Line 2
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300 break-words">
            {profile.address_line2 || "_"}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            City
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.city || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            State
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.state || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Zip code
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {profile.postal_code || "_"}
          </span>
        </div>
        <div>
          <span className="block text-xs text-gray-500 font-medium mb-1">
            Country
          </span>
          <span className="block text-sm sm:text-md font-medium text-link-300">
            {getCountryName(profile.country) || "_"}
          </span>
        </div>
      </div>
    </div>
  );

  const passwordLength = newPassword.length >= 8;
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== "";

  // For set password, we don't need current password validation
  const allRequirementsMet = shouldShowSetPassword
    ? passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch
    : passwordLength &&
      hasLowercase &&
      hasUppercase &&
      hasNumber &&
      hasSpecial &&
      passwordsMatch &&
      currentPassword !== "";

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px] w-full">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="p-0">
      {/* Display message at the top for mobile view */}
      {message && messageType && (
        <InlineMessage
          type={messageType}
          message={message}
          onClose={clearMessage}
        />
      )}

      <div className="flex flex-col lg:flex-row lg:items-start gap-4 sm:gap-6">
        {/* Profile Card */}
        <MainCard
          className="flex flex-col items-center w-full lg:w-1/3 p-4 sm:p-6 lg:p-8"
          border={true}
        >
          <img
            src={`${user?.image || "/images/profile.png"}`}
            alt="Profile"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover mb-3"
          />
          <div className="text-lg sm:text-xl lg:text-2xl font-semibold text-center mb-4 break-words leading-tight max-w-full overflow-hidden">
            {profile.name}
          </div>
          <div className="flex flex-col gap-3 sm:gap-4 w-full mb-4 sm:mb-6">
            {/* Email */}
            {user?.email && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <MailOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">
                    Email
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-link-300 break-all">
                    {user.email}
                  </span>
                </div>
              </div>
            )}
            {/* Phone */}
            {profile.phone_primary && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <PhoneOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">
                    Phone
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-link-300">
                    {profile.phone_primary}
                  </span>
                </div>
              </div>
            )}
            {/* Location */}
            {profile.city && profile.state && profile.country && (
              <div className="flex items-start gap-3 text-gray-700">
                <span className="bg-blue-50 rounded-[8px] w-[32px] h-[32px] sm:w-[38px] sm:h-[38px] flex items-center justify-center flex-shrink-0">
                  <EnvironmentOutlined className="text-sm sm:text-lg text-blue-500" />
                </span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs text-gray-500 font-medium">
                    Location
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-link-300">
                    {profile.city}, {profile.state},{" "}
                    {getCountryName(profile.country)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <Button
            title={editMode ? "Cancel Edit" : "Edit Profile"}
            variant="tertiary"
            size="large"
            onClick={editMode ? handleCancelEdit : handleEditToggle}
            className="w-full sm:w-auto"
          />
        </MainCard>

        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-4 sm:gap-6">
          {/* Personal Info */}
          <MainCard className="p-4 sm:p-6 lg:p-8" border={true}>
            <div className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">
              Personal Information
            </div>
            <form onSubmit={handleSavePersonalInfo}>
              {editMode ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="sm:col-span-2">
                      <TextField
                        label={"Full Name"}
                        id="full name"
                        fullWidth
                        required
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        onBlur={() => handleBlur("name")}
                        error={touched.name && errors.name.error}
                        helperText={touched.name ? errors.name.message : ""}
                        maxLength={50}
                        minLength={2}
                      />
                    </div>
                    <TextField
                      label="Date of Birth"
                      id="data of birth"
                      required
                      type="date"
                      fullWidth
                      value={formData.date_of_birth}
                      onChange={(e) =>
                        handleChange("date_of_birth", e.target.value)
                      }
                      onBlur={() => handleBlur("date_of_birth")}
                      error={
                        touched.date_of_birth && errors.date_of_birth.error
                      }
                      helperText={
                        touched.date_of_birth
                          ? errors.date_of_birth.message
                          : ""
                      }
                      min={minDate}
                      // max={maxDate}
                    />
                    <TextField
                      label="Company Name"
                      fullWidth
                      maxLength={150}
                      value={formData.company_name}
                      onChange={(e) =>
                        handleChange("company_name", e.target.value)
                      }
                      onBlur={() => handleBlur("company_name")}
                      error={touched.company_name && errors.company_name.error}
                      helperText={
                        touched.company_name ? errors.company_name.message : ""
                      }
                    />
                    <TextField
                      label="Phone"
                      fullWidth
                      type="tel"
                      maxLength={17}
                      value={formData.phone_primary}
                      onChange={(e) =>
                        handleChange("phone_primary", e.target.value)
                      }
                      onBlur={() => handleBlur("phone_primary")}
                      error={
                        touched.phone_primary && errors.phone_primary.error
                      }
                      helperText={
                        touched.phone_primary
                          ? errors.phone_primary.message
                          : ""
                      }
                    />
                    <TextField
                      label={"Email"}
                      id="email"
                      fullWidth
                      required
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      error={touched.email && errors.email.error}
                      helperText={touched.email ? errors.email.message : ""}
                      disabled
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 mt-4">
                    <div className="flex flex-col gap-4">
                      <TextField
                        label="Address Line 1"
                        fullWidth
                        maxLength={150}
                        value={formData.address_line1}
                        onChange={(e) =>
                          handleChange("address_line1", e.target.value)
                        }
                        onBlur={() => handleBlur("address_line1")}
                        error={
                          touched.address_line1 && errors.address_line1.error
                        }
                        helperText={
                          touched.address_line1
                            ? errors.address_line1.message
                            : ""
                        }
                      />
                      <TextField
                        label="Address Line 2"
                        fullWidth
                        maxLength={150}
                        value={formData.address_line2}
                        onChange={(e) =>
                          handleChange("address_line2", e.target.value)
                        }
                        onBlur={() => handleBlur("address_line2")}
                        error={
                          touched.address_line2 && errors.address_line2.error
                        }
                        helperText={
                          touched.address_line2
                            ? errors.address_line2.message
                            : ""
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField
                        label="City"
                        fullWidth
                        maxLength={50}
                        value={formData.city}
                        onChange={(e) => handleChange("city", e.target.value)}
                        onBlur={() => handleBlur("city")}
                        error={touched.city && errors.city.error}
                        helperText={touched.city ? errors.city.message : ""}
                      />
                      <TextField
                        label="State"
                        fullWidth
                        maxLength={50}
                        value={formData.state}
                        onChange={(e) => handleChange("state", e.target.value)}
                        onBlur={() => handleBlur("state")}
                        error={touched.state && errors.state.error}
                        helperText={touched.state ? errors.state.message : ""}
                      />
                      <TextField
                        label="Postal Code"
                        fullWidth
                        maxLength={50}
                        value={formData.postal_code}
                        onChange={(e) =>
                          handleChange("postal_code", e.target.value)
                        }
                        onBlur={() => handleBlur("postal_code")}
                        error={touched.postal_code && errors.postal_code.error}
                        helperText={
                          touched.postal_code ? errors.postal_code.message : ""
                        }
                      />
                      <CountrySelect
                        label="Country"
                        id="country"
                        required
                        value={formData.country || ""}
                        onChange={(selectedValue) =>
                          handleChange("country", selectedValue)
                        }
                        onBlur={() => handleBlur("country")}
                        error={touched.country && errors.country.error}
                        helperText={
                          touched.country ? errors.country.message : ""
                        }
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="sm:col-span-2">
                    <div>
                      <span className="block text-xs text-gray-500 font-medium mb-1">
                        Full Name
                      </span>
                      <span className="block text-sm sm:text-md font-medium text-link-300">
                        {profile.name || "_"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Date of Birth
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.date_of_birth || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Company Name
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.company_name || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Email
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300 break-all">
                      {profile.email || "_"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-500 font-medium mb-1">
                      Phone
                    </span>
                    <span className="block text-sm sm:text-md font-medium text-link-300">
                      {profile.phone_primary || "_"}
                    </span>
                  </div>
                </div>
              )}
              {editMode ? (
                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 sm:mt-8">
                  <Button
                    title="Cancel"
                    variant="tertiary"
                    size="large"
                    type="button"
                    onClick={handleCancelEdit}
                    className="w-full sm:w-auto order-2 sm:order-1"
                  />
                  <Button
                    title="Save"
                    variant="secondary"
                    size="large"
                    type="submit"
                    disabled={!hasFormChanges()}
                    className="w-full sm:w-auto order-1 sm:order-2"
                    endIcon={
                      isProfileUpdating ? (
                        <Spin size="small" color="white" />
                      ) : undefined
                    }
                  />
                </div>
              ) : (
                /* Address Info Accordion */
                <div className="mt-6">
                  <button
                    type="button"
                    className="flex items-center gap-2 text-sm sm:text-base font-medium text-[#212121] min-h-[44px] w-full justify-start"
                    onClick={() => setShowAddress((v) => !v)}
                    tabIndex={-1}
                    disabled={editMode}
                  >
                    {showAddress ? (
                      <DownOutlined className="text-xs text-[#212121]" />
                    ) : (
                      <RightOutlined className="text-xs text-[#212121]" />
                    )}
                    <EnvironmentOutlined className="text-[#212121]" />
                    Address Information
                  </button>
                  {(showAddress || editMode) && !editMode && (
                    <div className="transition-all duration-200">
                      {AddressInfo}
                    </div>
                  )}
                </div>
              )}
            </form>
          </MainCard>

          {/* Set Password or Change Password */}
          <MainCard className="p-4 sm:p-6 lg:p-8" border={true}>
            <div id="change-password">
              <div className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">
                {shouldShowSetPassword ? "Set Password" : "Change Password"}
              </div>

              {shouldShowSetPassword && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Set up a password</strong> to enable email/password
                    login in addition to your Google account.
                  </p>
                </div>
              )}

              <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                <div className="flex flex-col w-full gap-4">
                  {!shouldShowSetPassword && (
                    <div className="relative">
                      <TextField
                        label="Current Password"
                        type={showCurrentPassword ? "text" : "password"}
                        autoComplete="current-password"
                        fullWidth
                        value={currentPassword}
                        onChange={(e) =>
                          handlePasswordInputChange("current", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        tabIndex={-1}
                      >
                        <div className="pt-7">
                          {showCurrentPassword ? (
                            <EyeInvisibleOutlined className="text-lg" />
                          ) : (
                            <EyeOutlined className="text-lg" />
                          )}
                        </div>
                      </button>
                    </div>
                  )}
                  <div className="relative">
                    <TextField
                      label="New Password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      fullWidth
                      value={newPassword}
                      onChange={(e) =>
                        handlePasswordInputChange("new", e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      tabIndex={-1}
                    >
                      <div className="pt-7">
                        {showNewPassword ? (
                          <EyeInvisibleOutlined className="text-lg" />
                        ) : (
                          <EyeOutlined className="text-lg" />
                        )}
                      </div>
                    </button>
                  </div>
                  <div className="relative">
                    <TextField
                      label="Confirm Password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      fullWidth
                      value={confirmPassword}
                      onChange={(e) =>
                        handlePasswordInputChange("confirm", e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      tabIndex={-1}
                    >
                      <div className="pt-7">
                        {showConfirmPassword ? (
                          <EyeInvisibleOutlined className="text-lg" />
                        ) : (
                          <EyeOutlined className="text-lg" />
                        )}
                      </div>
                    </button>
                  </div>
                </div>
                <div className="flex flex-col w-full lg:max-w-sm">
                  <div className="bg-gray-50 rounded-[16px] border border-[#E2E8F0] p-4 text-xs text-gray-600 w-full">
                    <div className="font-medium mb-3 text-link-400 text-sm">
                      Password Requirements
                    </div>
                    <ul className="space-y-3">
                      <li className="flex items-center gap-2">
                        {passwordLength ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">At least 8 characters</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasLowercase ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One lowercase letter</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasUppercase ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One uppercase letter</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasNumber ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">One number</span>
                      </li>
                      <li className="flex items-center gap-2">
                        {hasSpecial ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">
                          One special character (e.g. ! @ # $ %)
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        {passwordsMatch ? (
                          <CheckOutlined className="text-[#475569] flex-shrink-0" />
                        ) : (
                          <CloseOutlined className="text-red-500 flex-shrink-0" />
                        )}
                        <span className="text-xs">Passwords match</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-4 sm:mt-6">
                <Button
                  title={
                    shouldShowSetPassword ? "Set Password" : "Update Password"
                  }
                  variant="secondary"
                  size="large"
                  onClick={
                    shouldShowSetPassword
                      ? handleSetPassword
                      : handleUpdatePassword
                  }
                  disabled={!allRequirementsMet || isPasswordUpdating}
                  className="w-full sm:w-auto"
                  endIcon={
                    isPasswordUpdating ? (
                      <Spin size="small" color="white" />
                    ) : undefined
                  }
                />
              </div>
            </div>
          </MainCard>
        </div>
      </div>
    </div>
  );
}
