import React, { useEffect, useRef, useState } from "react";
import { CloseOutlined, CameraOutlined } from "@ant-design/icons";

import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import countryList from "react-select-country-list";

import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { OrganizationData, OrganizationFormData } from "@/types/org";
import { ORGANIZATION_TYPES } from "@/constants/orgs";
import ProfileImage from "@/components/ui/ProfileImage";
import PhotoCropModal from "@/components/ui/profile/PhotoCropModal";

// Initialize the countries library
countries.registerLocale(en);

// Helper function to convert country name to ISO alpha-3 code
const getCountryCodeFromName = (countryName: string): string => {
  if (!countryName) return "";

  // If it's already a 3-letter code, return it
  if (
    countryName.length === 3 &&
    /^[A-Z]{3}$/.test(countryName.toUpperCase())
  ) {
    return countryName.toUpperCase();
  }

  // If it's a 2-letter code, convert to alpha-3
  if (countryName.length === 2) {
    const alpha3 = countries.alpha2ToAlpha3(countryName.toUpperCase());
    return alpha3 || countryName.toUpperCase();
  }

  // Try to find the country by name using the same list as CountrySelect
  const countryOptions = countryList()
    .getData()
    .find(
      (country) => country.label.toLowerCase() === countryName.toLowerCase()
    );

  if (countryOptions) {
    // Convert alpha-2 to alpha-3 (same as CountrySelect does)
    const alpha3 = countries.alpha2ToAlpha3(countryOptions.value);
    return alpha3 || countryOptions.value;
  }

  return "";
};

type FormValidationErrors = {
  [K in Exclude<
    keyof OrganizationFormData,
    "profile_photo" | "croppedPhotoBlob" | "shouldDeletePhoto"
  >]: {
    error: boolean;
    message: string;
  };
};

type FormTouchedFields = {
  [K in Exclude<
    keyof OrganizationFormData,
    "profile_photo" | "croppedPhotoBlob" | "shouldDeletePhoto"
  >]: boolean;
};

const initialFormData: OrganizationFormData = {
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
};

// Edit Modal Component
export default function EditOrganizationModal({
  isOpen,
  onClose,
  organization,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  organization: OrganizationData | null;
  onSave: (data: OrganizationFormData) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  // Form data and validation states
  const [formData, setFormData] =
    useState<OrganizationFormData>(initialFormData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [croppedPhotoBlob, setCroppedPhotoBlob] = useState<Blob | null>(null);
  const [shouldDeletePhoto, setShouldDeletePhoto] = useState(false);

  // Validate email format
  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Optional field
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Validate phone format
  const validatePhone = (phone: string): boolean => {
    if (!phone) return true; // Optional field
    return /^(\+)?\d{1,17}$/.test(phone);
  };

  // Validate country format
  const validateCountry = (country: string): boolean => {
    if (!country) return true; // Optional field for organization
    return /^[A-Z]{3}$/.test(country.toUpperCase());
  };

  const validateField = (
    field: keyof FormValidationErrors,
    value: string
  ): void => {
    switch (field) {
      case "name":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            name: { error: true, message: "Organization Name is required" },
          }));
        } else if (value.trim().length < 2) {
          setErrors((prev) => ({
            ...prev,
            name: {
              error: true,
              message: "Organization name must be at least 2 characters",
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
        if (value && !validateEmail(value)) {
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

      case "phone":
        if (value && !validatePhone(value)) {
          setErrors((prev) => ({
            ...prev,
            phone: {
              error: true,
              message:
                "Phone must start with optional + and contain 1-17 digits",
            },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phone: { error: false, message: "" },
          }));
        }
        break;

      case "org_type":
        if (!value.trim()) {
          setErrors((prev) => ({
            ...prev,
            org_type: { error: true, message: "Organization Type is required" },
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            org_type: { error: false, message: "" },
          }));
        }
        break;

      case "country":
        if (value && !validateCountry(value)) {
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

      default:
        // For fields without specific validation (website, description, address fields)
        setErrors((prev) => ({
          ...prev,
          [field]: { error: false, message: "" },
        }));
        break;
    }
  };

  // Simplified validateFields function
  const validateFields = (): boolean => {
    // Validate each field (skip profile_photo)
    const fieldsToValidate = (
      Object.keys(formData) as Array<keyof OrganizationFormData>
    ).filter((k) => k !== "profile_photo") as (keyof FormValidationErrors)[];

    fieldsToValidate.forEach((field: keyof FormValidationErrors) => {
      validateField(field, formData[field] as string);
    });

    // Check if form is valid based on current values
    const nameValid =
      Boolean(formData.name.trim()) && formData.name.trim().length >= 2;

    const orgTypeValid = Boolean(formData.org_type.trim());

    const emailValid = !formData.email || validateEmail(formData.email);

    const phoneValid = !formData.phone || validatePhone(formData.phone);

    const countryValid = !formData.country || validateCountry(formData.country);

    return (
      nameValid && orgTypeValid && emailValid && phoneValid && countryValid
    );
  };

  // Handle input blur
  const handleBlur = (field: keyof FormTouchedFields): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(
      field as keyof FormValidationErrors,
      formData[field] as string
    );
  };

  // Handle input change
  const handleChange = (
    field: keyof OrganizationFormData,
    value: string
  ): void => {
    // Transform country to uppercase if it's the country field
    const transformedValue =
      field === "country" && value ? value.toUpperCase() : value;

    setFormData((prev) => ({ ...prev, [field]: transformedValue }));

    // For required fields, validate immediately to provide instant feedback
    const requiredFields = ["name", "org_type"];
    const isTouched = (touched as Record<string, boolean>)[field as string];
    if (
      requiredFields.includes(field as keyof FormTouchedFields) ||
      isTouched
    ) {
      validateField(field as keyof FormValidationErrors, transformedValue);
    }
  };

  // Image selection and cropping handlers
  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setShowCropModal(true);
    } else if (file) {
      alert("Please select a valid image file");
    }
    // Reset input value to allow re-selecting the same file
    event.target.value = "";
  };

  const handleCropComplete = async (croppedImageBlob: Blob) => {
    // Store the cropped blob for upload when Save is clicked
    setCroppedPhotoBlob(croppedImageBlob);
    setShouldDeletePhoto(false); // Reset delete flag if user crops a new photo

    // Update preview with the cropped blob
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(URL.createObjectURL(croppedImageBlob));

    // Store blob reference in form data (for change detection)
    const croppedFile = new File([croppedImageBlob], "org_profile.webp", {
      type: croppedImageBlob.type || "image/webp",
    });
    setFormData((prev) => ({ ...prev, profile_photo: croppedFile }));

    setShowCropModal(false);
    setSelectedImage(null);
  };

  const handleCropCancel = () => {
    setShowCropModal(false);
    setSelectedImage(null);
  };

  const handleRemovePhoto = () => {
    // Set flag to delete photo when Save is clicked
    setShouldDeletePhoto(true);
    setCroppedPhotoBlob(null); // Clear any cropped photo

    // Update preview to show placeholder
    setFormData((prev) => ({ ...prev, profile_photo: null }));
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl("/images/profile.png");
    setSelectedImage(null);
    setShowCropModal(false);
  };

  // Check if form has changes (comparing with initial state from organization)
  const hasFormChanges = (): boolean => {
    if (!organization) return false;

    const countryCode = getCountryCodeFromName(
      organization.address?.country || ""
    );

    const originalData: OrganizationFormData = {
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
      country: countryCode,
      org_type: organization.org_type || "",
    };

    return Object.keys(formData).some((key) => {
      const field = key as keyof OrganizationFormData;
      return formData[field] !== originalData[field];
    });
  };

  // Populate form when organization changes or modal opens
  useEffect(() => {
    if (organization && isOpen) {
      const countryCode = getCountryCodeFromName(
        organization.address?.country || ""
      );

      const orgData: OrganizationFormData = {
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
        country: countryCode,
        org_type: organization.org_type || "",
      };

      setFormData(orgData);
      setErrors(initialErrors);
      setTouched(initialTouched);

      // Reset photo state when modal opens
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(organization?.logo_url || null);
      setCroppedPhotoBlob(null);
      setShouldDeletePhoto(false);
      setSelectedImage(null);
      setShowCropModal(false);
    }
  }, [organization, isOpen]);

  const onSubmit = async (
    e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();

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
      return;
    }

    setLoading(true);

    try {
      // Convert form data to the expected format
      // Include photo data for parent component to handle
      const OrganizationFormData: OrganizationFormData = {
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
        profile_photo: null, // Profile photo is handled separately
        croppedPhotoBlob: croppedPhotoBlob || null,
        shouldDeletePhoto: shouldDeletePhoto || false,
      };

      await onSave(OrganizationFormData);

      // Reset photo state after successful save
      setCroppedPhotoBlob(null);
      setShouldDeletePhoto(false);
    } catch (error: any) {
      console.error("Error saving organization:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form data to original organization data
    if (organization) {
      const countryCode = getCountryCodeFromName(
        organization.address?.country || ""
      );

      const orgData: OrganizationFormData = {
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
        country: countryCode,
        org_type: organization.org_type || "",
      };
      setFormData(orgData);
    }
    setErrors(initialErrors);
    setTouched(initialTouched);

    // Reset photo state
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(null);
    setCroppedPhotoBlob(null);
    setShouldDeletePhoto(false);
    setSelectedImage(null);
    setShowCropModal(false);

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full overflow-hidden relative">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Organization</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        <div
          className="p-6 overflow-y-auto"
          style={{
            maxHeight: "calc(90vh - 140px)",
            // Ensure select dropdowns can escape this container
            position: "relative",
            zIndex: 1,
          }}
        >
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Organization Information */}
            <MainCard className="p-6" border={true}>
              <div className="text-lg font-semibold mb-6">
                Organization Information
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                {/* Profile Photo */}
                <div className="flex flex-col items-center justify-center gap-2 w-1/3">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20">
                    <ProfileImage
                      src={
                        shouldDeletePhoto
                          ? "/images/profile.png"
                          : photoPreviewUrl ||
                            organization?.logo_url ||
                            "/images/profile.png"
                      }
                      fallbackSrc="/images/profile.png"
                      alt="Organization"
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover transition-all duration-200 ${
                        loading
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                      onClick={() => {
                        if (!loading) {
                          fileInputRef.current?.click();
                        }
                      }}
                    />
                    <div
                      className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-200 ${
                        loading ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                      onClick={() => {
                        if (!loading) {
                          fileInputRef.current?.click();
                        }
                      }}
                    >
                      <CameraOutlined className="text-white text-lg" />
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      disabled={loading}
                    />
                  </div>
                  <Button
                    title={shouldDeletePhoto ? "Upload" : "Delete Logo"}
                    variant="tertiary"
                    size="small"
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={
                      loading ||
                      shouldDeletePhoto ||
                      (!organization?.logo_url && !photoPreviewUrl)
                    }
                  />
                </div>
                {showCropModal && selectedImage && (
                  <PhotoCropModal
                    image={selectedImage}
                    onCropComplete={handleCropComplete}
                    onCancel={handleCropCancel}
                    isUploading={false}
                  />
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                  <div className="col-span-2">
                    <TextField
                      label="Organization Name"
                      fullWidth
                      showCounter={true}
                      maxLength={150}
                      required
                      disabled={loading}
                      placeholder="Enter organization name"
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
                    showCounter={true}
                    maxLength={250}
                    disabled={loading}
                    placeholder="https://example.com"
                    value={formData.website}
                    onChange={(e) => handleChange("website", e.target.value)}
                    onBlur={() => handleBlur("website")}
                    error={touched.website && errors.website.error}
                    helperText={touched.website ? errors.website.message : ""}
                  />

                  <div>
                    <label className="block text-sm font-normal text-[#595959] mb-[6px]">
                      Organization Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      className={`w-full px-2 py-[9px] text-sm border rounded-[10px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:border-2 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                        touched.org_type && errors.org_type.error
                          ? "border-red-500"
                          : "border-[#d1d5db]"
                      }`}
                      required={true}
                      disabled={true}
                      value={formData.org_type}
                      onChange={(e) => handleChange("org_type", e.target.value)}
                      onBlur={() => handleBlur("org_type")}
                      style={{ boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)" }}
                    >
                      <option value="">Select Type</option>
                      {ORGANIZATION_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    {touched.org_type && errors.org_type.error && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.org_type.message}
                      </p>
                    )}
                  </div>

                  <TextField
                    label="Phone"
                    fullWidth
                    showCounter={true}
                    maxLength={17}
                    disabled={loading}
                    placeholder="Enter phone number"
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
                    showCounter={true}
                    maxLength={250}
                    disabled={loading}
                    placeholder="contact@organization.com"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    error={touched.email && errors.email.error}
                    helperText={touched.email ? errors.email.message : ""}
                  />

                  {/* Description removed to match AddEditOrgModal */}
                </div>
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
                    showCounter={true}
                    maxLength={150}
                    disabled={loading}
                    placeholder="Street address, P.O. box, company name"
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
                    showCounter={true}
                    maxLength={150}
                    disabled={loading}
                    placeholder="Apartment, suite, unit, building, floor, etc."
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
                  showCounter={true}
                  maxLength={50}
                  disabled={loading}
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  onBlur={() => handleBlur("city")}
                  error={touched.city && errors.city.error}
                  helperText={touched.city ? errors.city.message : ""}
                />

                <TextField
                  label="State"
                  fullWidth
                  showCounter={true}
                  maxLength={50}
                  disabled={loading}
                  placeholder="State or Province"
                  value={formData.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  onBlur={() => handleBlur("state")}
                  error={touched.state && errors.state.error}
                  helperText={touched.state ? errors.state.message : ""}
                />

                <TextField
                  label="Postal Code"
                  fullWidth
                  showCounter={true}
                  maxLength={50}
                  disabled={loading}
                  placeholder="ZIP or Postal Code"
                  value={formData.postal_code}
                  onChange={(e) => handleChange("postal_code", e.target.value)}
                  onBlur={() => handleBlur("postal_code")}
                  error={touched.postal_code && errors.postal_code.error}
                  helperText={
                    touched.postal_code ? errors.postal_code.message : ""
                  }
                />

                <div style={{ position: "relative", zIndex: 2 }}>
                  <CountrySelect
                    label="Country"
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
            title="Save"
            variant="secondary"
            size="large"
            onClick={onSubmit}
            disabled={loading || !hasFormChanges()}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
