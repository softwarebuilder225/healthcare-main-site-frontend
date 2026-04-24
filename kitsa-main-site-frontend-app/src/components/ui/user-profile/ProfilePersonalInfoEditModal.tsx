"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { CountrySelect } from "@/components/ui/CountrySelect";
import { PersonalInfoFormData } from "@/types/user";
import { getCountryOptions, validateEmail } from "@/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type FormValidationErrors = {
  [K in keyof PersonalInfoFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof PersonalInfoFormData]: boolean;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const initialErrors: FormValidationErrors = {
  name: { error: false, message: "" },
  user_uq_id: { error: false, message: "" },
  profile_id: { error: false, message: "" },
  profile_photo_medium_url: { error: false, message: "" },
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
  personal_job_title: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  name: false,
  user_uq_id: false,
  profile_id: false,
  profile_photo_medium_url: false,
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
  personal_job_title: false,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProfilePersonalInfoEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: PersonalInfoFormData;
  onConfirm: (data: PersonalInfoFormData) => Promise<void>;
  loading: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProfilePersonalInfoEditModal({
  isOpen,
  onClose,
  initialData,
  onConfirm,
  loading,
}: ProfilePersonalInfoEditModalProps) {
  const [formData, setFormData] = useState<PersonalInfoFormData>(initialData);
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const prevIsOpenRef = useRef<boolean>(false);

  const countryOptions = useMemo(() => getCountryOptions(), []);

  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();
    return {
      maxDate: new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
      )
        .toISOString()
        .split("T")[0],
      minDate: new Date(
        today.getFullYear() - 120,
        today.getMonth(),
        today.getDate()
      )
        .toISOString()
        .split("T")[0],
    };
  }, []);

  // Initialize local form data only when modal transitions from closed to open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData(initialData);
      setErrors(initialErrors);
      setTouched(initialTouched);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, initialData]);

  // ── Validation ──────────────────────────────────────────────────────────────

  const validatePhone = (phone: string) =>
    !phone || /^(\+)?\d{1,17}$/.test(phone);

  const validateCountry = (country: string) =>
    !country || /^[A-Z]{3}$/.test(country.toUpperCase());

  const validateField = (
    field: keyof FormValidationErrors,
    value: string,
    currentFormData?: PersonalInfoFormData
  ) => {
    const setError = (msg: string) =>
      setErrors((prev) => ({
        ...prev,
        [field]: { error: !!msg, message: msg },
      }));

    switch (field) {
      case "name":
        if (!value.trim()) return setError("Full Name is required");
        if (value.trim().length < 2)
          return setError("Name must be at least 2 characters");
        if (!/^[a-zA-Z\s'-]+$/.test(value))
          return setError(
            "Name can only contain letters, spaces, hyphens, and apostrophes"
          );
        return setError("");
      case "email":
        if (!value.trim()) return setError("Email is required");
        if (!validateEmail(value))
          return setError("Must be a valid email address");
        return setError("");
      case "phone_primary":
        return setError(
          validatePhone(value)
            ? ""
            : "Phone must start with optional + and contain 1-17 digits"
        );
      case "country":
        return setError(
          validateCountry(value)
            ? ""
            : "Country must be a valid 3-letter ISO code"
        );
      case "personal_job_title":
        if (value.length > 100)
          return setError("Headline must be 100 characters or fewer");
        return setError("");
      default:
        return setError("");
    }
  };

  const validateAll = (data: PersonalInfoFormData): boolean => {
    (Object.keys(data) as (keyof FormValidationErrors)[]).forEach((f) => {
      const val = data[f as keyof PersonalInfoFormData];
      if (typeof val === "string") {
        validateField(f, val);
      }
    });
    return (
      Boolean(data.name.trim()) &&
      data.name.trim().length >= 2 &&
      /^[a-zA-Z\s'-]+$/.test(data.name) &&
      Boolean(data.email.trim()) &&
      validateEmail(data.email) &&
      validatePhone(data.phone_primary) &&
      validateCountry(data.country)
    );
  };

  const handleBlur = (field: keyof FormTouchedFields) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = formData[field as keyof PersonalInfoFormData];
    if (typeof val === "string") {
      validateField(field as keyof FormValidationErrors, val);
    }
  };

  const handleChange = (field: keyof PersonalInfoFormData, value: string) => {
    const transformed =
      field === "country" && value ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [field]: transformed }));
    if (
      ["name", "email"].includes(field) ||
      touched[field as keyof FormTouchedFields]
    ) {
      setTouched((prev) => ({ ...prev, [field]: true }));
      validateField(field as keyof FormValidationErrors, transformed);
    }
  };

  const hasFormChanges = () =>
    Object.keys(formData).some(
      (k) =>
        (formData[k as keyof PersonalInfoFormData] || "") !==
        (initialData[k as keyof PersonalInfoFormData] || "")
    );

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const allTouched = Object.keys(formData).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {} as FormTouchedFields
    );
    setTouched(allTouched);
    if (!validateAll(formData)) return;
    await onConfirm(formData);
  };

  // ── Close ───────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setFormData(initialData);
    setErrors(initialErrors);
    setTouched(initialTouched);
    onClose();
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Personal Information"
      subtitle="Update your personal details and contact information."
      headerIcon={<UserRound className="h-5 w-5" />}
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex flex-row justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title="Save Changes"
            variant="secondary"
            size="large"
            type="submit"
            form="personal-info-form"
            disabled={loading || !hasFormChanges()}
            className="rounded-full px-6 min-w-[130px]"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="personal-info-form" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <TextField
              label="Full Name"
              fullWidth
              required
              showCounter
              maxLength={50}
              minLength={2}
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={() => handleBlur("name")}
              error={touched.name && errors.name.error}
              helperText={touched.name ? errors.name.message : ""}
            />
          </div>
          <div className="sm:col-span-2">
            <TextField
              label="Headline"
              fullWidth
              showCounter
              maxLength={100}
              placeholder="Ex: Software Engineer"
              value={formData.personal_job_title ?? ""}
              onChange={(e) => handleChange("personal_job_title", e.target.value)}
              onBlur={() => handleBlur("personal_job_title")}
              error={touched.personal_job_title && errors.personal_job_title?.error}
              helperText={touched.personal_job_title ? errors.personal_job_title?.message : ""}
            />
          </div>
          <TextField
            label="Date of Birth"
            type="date"
            fullWidth
            value={formData.date_of_birth}
            onChange={(e) => handleChange("date_of_birth", e.target.value)}
            onBlur={() => handleBlur("date_of_birth")}
            error={touched.date_of_birth && errors.date_of_birth.error}
            helperText={
              touched.date_of_birth ? errors.date_of_birth.message : ""
            }
            min={minDate}
            max={maxDate}
          />
          <TextField
            label="Company Name"
            fullWidth
            showCounter
            maxLength={150}
            value={formData.company_name}
            onChange={(e) => handleChange("company_name", e.target.value)}
            onBlur={() => handleBlur("company_name")}
            error={touched.company_name && errors.company_name.error}
            helperText={touched.company_name ? errors.company_name.message : ""}
          />
          <TextField
            label="Phone"
            type="tel"
            fullWidth
            showCounter
            maxLength={17}
            value={formData.phone_primary}
            onChange={(e) => handleChange("phone_primary", e.target.value)}
            onBlur={() => handleBlur("phone_primary")}
            error={touched.phone_primary && errors.phone_primary.error}
            helperText={
              touched.phone_primary ? errors.phone_primary.message : ""
            }
          />
          <TextField
            label="Email"
            fullWidth
            required
            showCounter
            maxLength={150}
            value={formData.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            error={touched.email && errors.email.error}
            helperText={touched.email ? errors.email.message : ""}
            disabled
          />
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <TextField
            label="Address Line 1"
            fullWidth
            showCounter
            maxLength={150}
            value={formData.address_line1}
            onChange={(e) => handleChange("address_line1", e.target.value)}
            onBlur={() => handleBlur("address_line1")}
            error={touched.address_line1 && errors.address_line1.error}
            helperText={
              touched.address_line1 ? errors.address_line1.message : ""
            }
          />
          <TextField
            label="Address Line 2"
            fullWidth
            showCounter
            maxLength={150}
            value={formData.address_line2}
            onChange={(e) => handleChange("address_line2", e.target.value)}
            onBlur={() => handleBlur("address_line2")}
            error={touched.address_line2 && errors.address_line2.error}
            helperText={
              touched.address_line2 ? errors.address_line2.message : ""
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="City"
              fullWidth
              showCounter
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
              showCounter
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
              showCounter
              maxLength={50}
              value={formData.postal_code}
              onChange={(e) => handleChange("postal_code", e.target.value)}
              onBlur={() => handleBlur("postal_code")}
              error={touched.postal_code && errors.postal_code.error}
              helperText={touched.postal_code ? errors.postal_code.message : ""}
            />
            <CountrySelect
              label="Country"
              value={formData.country || ""}
              onChange={(v) => handleChange("country", v)}
              onBlur={() => handleBlur("country")}
              error={touched.country && errors.country.error}
              helperText={touched.country ? errors.country.message : ""}
              openDirection="top"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
