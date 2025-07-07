import React, { useEffect, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { useAuth } from "@/components/Contexts/AuthContext";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";
import { CountrySelect } from "@/components/SharedComponent/CountrySelector";

// Initialize the countries library
countries.registerLocale(en);

// Define form data structure
type OrgFormData = {
  name: string;
  website: string;
  phone: string;
  email: string;
  description: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  org_type: string;
  user_id: string;
  org_uq_id: string;
};

type FormValidationErrors = {
  [K in keyof OrgFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof OrgFormData]: boolean;
};

const initialFormData: OrgFormData = {
  name: "",
  website: "",
  phone: "",
  email: "",
  description: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
  org_type: "",
  user_id: "",
  org_uq_id: ""
};

const initialErrors: FormValidationErrors = {
  name: { error: false, message: "" },
  website: { error: false, message: "" },
  phone: { error: false, message: "" },
  email: { error: false, message: "" },
  description: { error: false, message: "" },
  address1: { error: false, message: "" },
  address2: { error: false, message: "" },
  city: { error: false, message: "" },
  state: { error: false, message: "" },
  postal_code: { error: false, message: "" },
  country: { error: false, message: "" },
  org_type: { error: false, message: "" },
  user_id: { error: false, message: "" },
  org_uq_id: { error: false, message: "" }
};

const initialTouched: FormTouchedFields = {
  name: false,
  website: false,
  phone: false,
  email: false,
  description: false,
  address1: false,
  address2: false,
  city: false,
  state: false,
  postal_code: false,
  country: false,
  org_type: false,
  user_id: false,
  org_uq_id: false
};

// Add/Edit Organization Modal Component
export default function OrganizationModal({
  isOpen,
  onClose,
  organization,
  onSave,
  mode = "edit"
}: {
  isOpen: boolean;
  onClose: () => void;
  organization?: OrganizationData | null;
  onSave: (data: OrganizationFormData) => Promise<void>;
  mode?: "add" | "edit";
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info' | ''>("");

  // Form data and validation states
  const [formData, setFormData] = useState<OrgFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);
  const [isFormValid, setIsFormValid] = useState<boolean>(false);

  // Determine if we're in add or edit mode
  const isEditMode = mode === "edit" && organization;
  const isAddMode = mode === "add" || !organization;

  // Clear messages when user interacts with form
  const clearMessage = () => {
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  // Validate email format
  const validateEmail = (email: string): boolean => {
    if (!email.trim()) return true; // Optional field
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && email.length <= 254;
  };

  // Validate website format
  const validateWebsite = (website: string): boolean => {
    if (!website.trim()) return true; // Optional field
    const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return urlRegex.test(website);
  };

  // Validate phone format
  const validatePhone = (phone: string): boolean => {
    if (!phone) return true; // Optional field
    return /^(\+)?\d{1,17}$/.test(phone);
  };

  // Validate country format
  const validateCountry = (country: string): boolean => {
    if (!country) return true; // Optional field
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
            name: { error: true, message: "Organization name is required" },
          }));
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must be at least 2 characters",
            },
          }));
        } else if (value.trim().length > 100) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Name must not exceed 100 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            name: { error: false, message: "" },
          }));
        }
        break;

      case "org_type":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            org_type: { error: true, message: "Organization type is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            org_type: { error: false, message: "" },
          }));
        }
        break;

      case "website":
        if (value && !validateWebsite(value)) {
          setErrors((prev) => ({
            ...prev,
            website: {
              error: true,
              message: "Please enter a valid website URL",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            website: { error: false, message: "" },
          }));
        }
        break;

      case "email":
        if (value && !validateEmail(value)) {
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

      case "phone":
        if (value && !validatePhone(value)) {
          setErrors((prev) => ({
            ...prev,
            phone: {
              error: true,
              message: "Phone must start with optional + and contain 1-17 digits",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phone: { error: false, message: "" },
          }));
        }
        break;

      case "country":
        if (value && !validateCountry(value)) {
          setErrors((prev) => ({
            ...prev,
            country: {
              error: true,
              message: "Country must be a valid 3-letter ISO code (e.g., USA, GBR, FRA)",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            country: { error: false, message: "" },
          }));
        }
        break;

      case "description":
        if (value && value.trim().length > 500) {
          setErrors((prev) => ({
            ...prev,
            description: {
              error: true,
              message: "Description must not exceed 500 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            description: { error: false, message: "" },
          }));
        }
        break;

      case "address1":
        if (value && value.trim().length > 150) {
          setErrors((prev) => ({
            ...prev,
            address1: {
              error: true,
              message: "Address line 1 must not exceed 150 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            address1: { error: false, message: "" },
          }));
        }
        break;

      case "address2":
        if (value && value.trim().length > 150) {
          setErrors((prev) => ({
            ...prev,
            address2: {
              error: true,
              message: "Address line 2 must not exceed 150 characters",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            address2: { error: false, message: "" },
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
    const fieldsToValidate = Object.keys(formData) as (keyof FormValidationErrors)[];

    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field]);
    });

    // Check if form is valid based on current values
    const nameValid = Boolean(formData.name.trim()) &&
      formData.name.trim().length >= 2 &&
      formData.name.trim().length <= 100;

    const orgTypeValid = Boolean(formData.org_type.trim());

    const websiteValid = !formData.website || validateWebsite(formData.website);
    const emailValid = !formData.email || validateEmail(formData.email);
    const phoneValid = !formData.phone || validatePhone(formData.phone);
    const countryValid = !formData.country || validateCountry(formData.country);

    // Additional validations for optional fields with length limits
    const descriptionValid = !formData.description || formData.description.trim().length <= 500;
    const address1Valid = !formData.address1 || formData.address1.trim().length <= 150;
    const address2Valid = !formData.address2 || formData.address2.trim().length <= 150;
    const cityValid = !formData.city || formData.city.trim().length <= 50;
    const stateValid = !formData.state || formData.state.trim().length <= 50;
    const postalCodeValid = !formData.postal_code || formData.postal_code.trim().length <= 50;

    return nameValid &&
      orgTypeValid &&
      websiteValid &&
      emailValid &&
      phoneValid &&
      countryValid &&
      descriptionValid &&
      address1Valid &&
      address2Valid &&
      cityValid &&
      stateValid &&
      postalCodeValid;
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field as keyof FormValidationErrors, formData[field]);
  };

  // Handle input change
  const handleChange = (
    field: keyof OrgFormData,
    value: string
  ): void => {
    // Transform country to uppercase if it's the country field
    const transformedValue = field === 'country' && value ? value.toUpperCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // Clear any existing messages when user starts typing
    clearMessage();

    // For required fields, validate immediately to provide instant feedback
    const requiredFields = ['name', 'org_type'];
    if (requiredFields.includes(field) || touched[field]) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  // Check if form has changes (for edit mode)
  const hasFormChanges = (): boolean => {
    if (isAddMode) return true; // Always allow save in add mode if form is valid

    if (!organization) return false;

    return (
      formData.name !== (organization.name || "") ||
      formData.website !== (organization.website || "") ||
      formData.phone !== (organization.contact?.phone || "") ||
      formData.email !== (organization.contact?.email || "") ||
      formData.description !== (organization.description || "") ||
      formData.address1 !== (organization.address?.address1 || "") ||
      formData.address2 !== (organization.address?.address2 || "") ||
      formData.city !== (organization.address?.city || "") ||
      formData.state !== (organization.address?.state || "") ||
      formData.postal_code !== (organization.address?.postal_code || "") ||
      formData.country !== (organization.address?.country || "") ||
      formData.org_type !== (organization.org_type || "")
    );
  };

  // Update form validity when form data changes
  useEffect(() => {
    // Check if form is valid based on current values
    const nameValid = Boolean(formData.name.trim()) &&
      formData.name.trim().length >= 2 &&
      formData.name.trim().length <= 100;

    const orgTypeValid = Boolean(formData.org_type.trim());

    const websiteValid = !formData.website || validateWebsite(formData.website);
    const emailValid = !formData.email || validateEmail(formData.email);
    const phoneValid = !formData.phone || validatePhone(formData.phone);
    const countryValid = !formData.country || validateCountry(formData.country);

    // Additional validations for optional fields with length limits
    const descriptionValid = !formData.description || formData.description.trim().length <= 500;
    const address1Valid = !formData.address1 || formData.address1.trim().length <= 150;
    const address2Valid = !formData.address2 || formData.address2.trim().length <= 150;
    const cityValid = !formData.city || formData.city.trim().length <= 50;
    const stateValid = !formData.state || formData.state.trim().length <= 50;
    const postalCodeValid = !formData.postal_code || formData.postal_code.trim().length <= 50;

    const isValid = nameValid &&
      orgTypeValid &&
      websiteValid &&
      emailValid &&
      phoneValid &&
      countryValid &&
      descriptionValid &&
      address1Valid &&
      address2Valid &&
      cityValid &&
      stateValid &&
      postalCodeValid;

    setIsFormValid(isValid);
  }, [formData]);

  // Populate form when organization changes or mode changes
  useEffect(() => {
    if (isEditMode && organization) {
      const orgData: OrgFormData = {
        name: organization.name || "",
        website: organization.website || "",
        phone: organization.contact?.phone || "",
        email: organization.contact?.email || "",
        description: organization.description || "",
        address1: organization.address?.address1 || "",
        address2: organization.address?.address2 || "",
        city: organization.address?.city || "",
        state: organization.address?.state || "",
        postal_code: organization.address?.postal_code || "",
        country: organization.address?.country || "",
        org_type: organization.org_type || "",
        org_uq_id: organization.org_uq_id || "",
        user_id: user?.id || ""
      };
      setFormData(orgData);
    } else if (isAddMode) {
      // Reset form for add mode
      setFormData({
        ...initialFormData,
        user_id: user?.id || ""
      });
    }

    // Clear messages and validation when modal opens/closes or mode changes
    clearMessage();
    setErrors(initialErrors);
    setTouched(initialTouched);
    setIsFormValid(false);
  }, [organization, mode, user?.id, isEditMode, isAddMode]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    // Clear any existing messages
    setMessage("");
    setMessageType("");

    // Mark all fields as touched
    const allTouched: FormTouchedFields = Object.keys(formData).reduce((acc, key) => ({
      ...acc,
      [key]: true
    }), {} as FormTouchedFields);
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
      // Convert form data to the expected format
      const organizationFormData: OrganizationFormData = {
        name: formData.name,
        website: formData.website || "",
        phone: formData.phone || "",
        email: formData.email || "",
        description: formData.description || "",
        address1: formData.address1 || "",
        address2: formData.address2 || "",
        city: formData.city || "",
        state: formData.state || "",
        postal_code: formData.postal_code || "",
        country: formData.country || "",
        org_type: formData.org_type,
        user_id: formData.user_id,
        org_uq_id: formData.org_uq_id
      };

      await onSave(organizationFormData);

      setMessage(`Organization ${isAddMode ? 'created' : 'updated'} successfully!`);
      setMessageType('success');

      // Clear success message after 3 seconds and close modal
      setTimeout(() => {
        clearMessage();
        handleClose();
      }, 3000);
    } catch (error: any) {
      console.error(`Error ${isAddMode ? 'creating' : 'saving'} organization:`, error);

      let errorMessage = `Failed to ${isAddMode ? 'create' : 'update'} organization. Please try again.`;

      if (error?.message) {
        if (error.message.toLowerCase().includes('network')) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes('validation')) {
          errorMessage = "Please check your organization information and try again.";
        } else if (error.message.toLowerCase().includes('duplicate') || error.message.toLowerCase().includes('already exists')) {
          errorMessage = "An organization with this name already exists.";
        } else if (error.message.toLowerCase().includes('permission')) {
          errorMessage = "You don't have permission to perform this action.";
        } else {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form when closing
    if (isAddMode) {
      setFormData({
        ...initialFormData,
        user_id: user?.id || ""
      });
    }
    setErrors(initialErrors);
    setTouched(initialTouched);
    setIsFormValid(false);
    clearMessage();
    onClose();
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
      <div className={`mb-4 sm:mb-6 p-4 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-8">
          {message}
        </div>
        <button
          type="button"
          onClick={clearMessage}
          className="absolute top-3 right-3 text-current hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 rounded-sm transition-colors duration-200"
          aria-label="Close message"
        >
          <CloseOutlined className="text-sm" />
        </button>
      </div>
    );
  };

  if (!isOpen) return null;

  const modalTitle = isAddMode ? "Add Organization" : "Edit Organization";
  const submitButtonText = isAddMode ? "Create Organization" : "Save Changes";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative" style={{ zIndex: 51 }}>
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{modalTitle}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content - ENHANCED: Better overflow handling */}
        <div
          className="p-6 overflow-y-auto"
          style={{
            maxHeight: 'calc(90vh - 140px)',
            // Ensure select dropdowns can escape this container
            position: 'relative',
            zIndex: 1
          }}
        >
          {/* Display message */}
          {renderMessage()}

          <form onSubmit={onSubmit} className="space-y-6">
            {/* Organization Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Organization Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Organization Name"
                    fullWidth
                    required
                    maxLength={150}
                    placeholder="Enter organization name"
                    disabled={loading}
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    error={touched.name && errors.name.error}
                    helperText={touched.name ? errors.name.message : ""}
                  />
                </div>

                <TextField
                  label="Website"
                  fullWidth
                  maxLength={250}
                  placeholder="https://example.com"
                  disabled={loading}
                  value={formData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  onBlur={() => handleBlur("website")}
                  error={touched.website && errors.website.error}
                  helperText={touched.website ? errors.website.message : ""}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed ${touched.org_type && errors.org_type.error ? 'border-red-500' : 'border-gray-300'
                      }`}
                    required
                    disabled={loading}
                    value={formData.org_type}
                    onChange={(e) => handleChange("org_type", e.target.value)}
                    onBlur={() => handleBlur("org_type")}
                  >
                    <option value="">Select Type</option>
                    {ORGANIZATION_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {touched.org_type && errors.org_type.error && (
                    <p className="mt-1 text-sm text-red-600">{errors.org_type.message}</p>
                  )}
                </div>

                <TextField
                  label="Phone"
                  fullWidth
                  type="tel"
                  maxLength={17}
                  placeholder="Enter phone number"
                  disabled={loading}
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  onBlur={() => handleBlur("phone")}
                  error={touched.phone && errors.phone.error}
                  helperText={touched.phone ? errors.phone.message : ""}
                />

                <TextField
                  label="Email"
                  fullWidth
                  type="email"
                  maxLength={250}
                  placeholder="contact@organization.com"
                  disabled={loading}
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  error={touched.email && errors.email.error}
                  helperText={touched.email ? errors.email.message : ""}
                />

                <div className="col-span-2">
                  <TextField
                    label="Description"
                    fullWidth
                    maxLength={300}
                    placeholder="Brief description of the organization"
                    disabled={loading}
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    onBlur={() => handleBlur("description")}
                    error={touched.description && errors.description.error}
                    helperText={touched.description ? errors.description.message : ""}
                  />
                </div>
              </div>
            </MainCard>

            {/* Address Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">Address Information</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <TextField
                    label="Address Line 1"
                    fullWidth
                    maxLength={150}
                    placeholder="Street address, P.O. box, company name"
                    disabled={loading}
                    value={formData.address1}
                    onChange={(e) => handleChange("address1", e.target.value)}
                    onBlur={() => handleBlur("address1")}
                    error={touched.address1 && errors.address1.error}
                    helperText={touched.address1 ? errors.address1.message : ""}
                  />
                </div>

                <div className="col-span-2">
                  <TextField
                    label="Address Line 2"
                    fullWidth
                    maxLength={150}
                    placeholder="Apartment, suite, unit, building, floor, etc."
                    disabled={loading}
                    value={formData.address2}
                    onChange={(e) => handleChange("address2", e.target.value)}
                    onBlur={() => handleBlur("address2")}
                    error={touched.address2 && errors.address2.error}
                    helperText={touched.address2 ? errors.address2.message : ""}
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
                  label="State"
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
                  onChange={(e) => handleChange("postal_code", e.target.value)}
                  onBlur={() => handleBlur("postal_code")}
                  error={touched.postal_code && errors.postal_code.error}
                  helperText={touched.postal_code ? errors.postal_code.message : ""}
                />

                {/* ENHANCED: Country select with better positioning context */}
                <div style={{ position: 'relative', zIndex: 2 }}>
                  <CountrySelect
                    label="Country"
                    openDirection="top"
                    value={formData.country || ""}
                    onChange={(selectedValue) => handleChange("country", selectedValue)}
                    onBlur={() => handleBlur("country")}
                    error={touched.country && errors.country.error}
                    helperText={touched.country ? errors.country.message : ""}
                    disabled={loading}
                  />
                </div>
              </div>
            </MainCard>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={handleClose}
            disabled={loading}
          />
          <Button
            title={submitButtonText}
            variant="secondary"
            size="large"
            onClick={onSubmit}
            disabled={loading || (isEditMode && !hasFormChanges()) || !isFormValid}
            endIcon={
              loading ? (
                <Spin size="small" color="white" />
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}