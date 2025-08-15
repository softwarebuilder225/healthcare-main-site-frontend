import React, { useEffect, useState, useMemo } from "react";
import { CloseOutlined } from "@ant-design/icons";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { UpdateOrgUserData, AdminUpdateUserForm } from "@/types/org";
import { getOrgUserProfile } from "@/app/api/kitsa-admin/users";

// Initialize the countries library
countries.registerLocale(en);

// Define form data structure
type UserFormData = {
  name: string;
  date_of_birth: string;
  company_name: string;
  phone_primary: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

type FormValidationErrors = {
  [K in keyof UserFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof UserFormData]: boolean;
};

const initialFormData: UserFormData = {
  name: "",
  date_of_birth: "",
  company_name: "",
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
  date_of_birth: { error: false, message: "" },
  company_name: { error: false, message: "" },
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
  date_of_birth: false,
  company_name: false,
  phone_primary: false,
  address_line1: false,
  address_line2: false,
  city: false,
  state: false,
  postal_code: false,
  country: false,
};

export default function EditUserModal({
  isOpen,
  onClose,
  user,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: UpdateOrgUserData | null;
  onSave: (data: AdminUpdateUserForm, targetUserId: number) => Promise<void>;
}) {
  const [fetchLoading, setFetchLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Form data and validation states
  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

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

  // Clear messages when user interacts with forms
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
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
  const handleChange = (field: keyof UserFormData, value: string): void => {
    // Transform country to uppercase if it's the country field
    const transformedValue =
      field === "country" && value ? value.toUpperCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    // For required fields, validate immediately to provide instant feedback
    const requiredFields = ["name", "date_of_birth", "country"];
    if (requiredFields.includes(field) || touched[field]) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  // Check if form has changes (comparing with initial state from API)
  const hasFormChanges = (): boolean => {
    return Object.keys(formData).some((key) => {
      const field = key as keyof UserFormData;
      return formData[field] !== initialFormData[field];
    });
  };

  // Fetch user data when modal opens
  useEffect(() => {
    const fetchUser = async () => {
      if (isOpen && user) {
        setFetchLoading(true);
        clearMessage();
        setErrors(initialErrors);
        setTouched(initialTouched);
        try {
          const responseData = await getOrgUserProfile(user.user_id.toString());
          const userData: UserFormData = {
            name: responseData.name || "",
            date_of_birth: responseData.date_of_birth || "",
            company_name: responseData.company_name || "",
            phone_primary: responseData.phone_primary || "",
            address_line1: responseData.address_line1 || "",
            address_line2: responseData.address_line2 || "",
            city: responseData.city || "",
            state: responseData.state || "",
            postal_code: responseData.postal_code || "",
            country: responseData.country || "",
          };
          setFormData(userData);
          // Store initial data for change detection
          Object.assign(initialFormData, userData);
        } catch (error: any) {
          console.error("Error fetching user:", error);

          const errorMessage =
            error.message || "Failed to load user data. Please try again.";

          setMessage(errorMessage);
          setMessageType("error");
        } finally {
          setFetchLoading(false);
        }
      }
    };

    fetchUser();
  }, [isOpen, user]);

  const onSubmit = async (
    e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    if (!user) return;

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

    setLoading(true);

    try {
      await onSave(formData, user.user_id);

      setMessage("User profile updated successfully!");
      setMessageType("success");

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        onClose();
      }, 3000);
    } catch (error: any) {
      console.error("Error saving user:", error);

      const errorMessage =
        error.message || "Failed to update user profile. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    clearMessage();
    setErrors(initialErrors);
    setTouched(initialTouched);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative"
        style={{ zIndex: 51 }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit User Profile</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading || fetchLoading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div
          className="p-6 overflow-y-auto"
          style={{
            maxHeight: "calc(90vh - 140px)",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Message display */}
          {message && messageType && (
            <InlineMessage
              type={messageType}
              message={message}
              onClose={clearMessage}
            />
          )}

          {fetchLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Spin size="large" />
                <p className="mt-4 text-gray-600">Loading user profile...</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6">
              {/* User Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">
                  Personal Information
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <TextField
                    label="Full Name"
                    fullWidth
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="Enter user's full name"
                    disabled={loading}
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    error={touched.name && errors.name.error}
                    helperText={touched.name ? errors.name.message : ""}
                  />

                  <TextField
                    label="Date of Birth"
                    type="date"
                    fullWidth
                    required
                    disabled={loading}
                    value={formData.date_of_birth}
                    onChange={(e) =>
                      handleChange("date_of_birth", e.target.value)
                    }
                    onBlur={() => handleBlur("date_of_birth")}
                    error={touched.date_of_birth && errors.date_of_birth.error}
                    helperText={
                      touched.date_of_birth ? errors.date_of_birth.message : ""
                    }
                    min={minDate}
                  // max={maxDate}
                  />

                  <TextField
                    label="Company Name"
                    fullWidth
                    maxLength={150}
                    placeholder="User's company or organization"
                    disabled={loading}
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
                    label="Primary Phone"
                    type="tel"
                    fullWidth
                    maxLength={17}
                    placeholder="Primary contact phone number"
                    disabled={loading}
                    value={formData.phone_primary}
                    onChange={(e) =>
                      handleChange("phone_primary", e.target.value)
                    }
                    onBlur={() => handleBlur("phone_primary")}
                    error={touched.phone_primary && errors.phone_primary.error}
                    helperText={
                      touched.phone_primary ? errors.phone_primary.message : ""
                    }
                  />
                </div>
              </MainCard>

              {/* Address Information */}
              <MainCard className="p-6" border={true}>
                <div className="text-lg font-semibold mb-6">
                  Address Information
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <TextField
                      label="Address Line 1"
                      fullWidth
                      maxLength={150}
                      placeholder="Street address, P.O. box, company name"
                      disabled={loading}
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
                  </div>

                  <div className="col-span-2">
                    <TextField
                      label="Address Line 2"
                      fullWidth
                      maxLength={150}
                      placeholder="Apartment, suite, unit, building, floor, etc."
                      disabled={loading}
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

                  <TextField
                    label="City"
                    fullWidth
                    maxLength={50}
                    placeholder="City"
                    disabled={loading}
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    onBlur={() => handleBlur("city")}
                    error={touched.city && errors.city.error}
                    helperText={touched.city ? errors.city.message : ""}
                  />

                  <TextField
                    label="State/Province"
                    fullWidth
                    maxLength={50}
                    placeholder="State or Province"
                    disabled={loading}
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
                    placeholder="ZIP or Postal Code"
                    disabled={loading}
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

                  {/* Country select with better positioning context */}
                  <div style={{ position: "relative", zIndex: 2 }}>
                    <CountrySelect
                      label="Country"
                      required
                      openDirection="top"
                      value={formData.country || ""}
                      onChange={(selectedValue) =>
                        handleChange("country", selectedValue)
                      }
                      onBlur={() => handleBlur("country")}
                      error={touched.country && errors.country.error}
                      helperText={touched.country ? errors.country.message : ""}
                      disabled={loading}
                    />
                  </div>
                </div>
              </MainCard>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading || fetchLoading}
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            onClick={onSubmit}
            disabled={loading || fetchLoading || !hasFormChanges()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
