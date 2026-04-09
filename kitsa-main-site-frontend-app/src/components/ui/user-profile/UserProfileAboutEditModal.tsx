"use client";

import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { UserInfoProfile } from "@/types/user-profile";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AboutFormData {
  job_title: string;
  bio: string;
  website: string;
  linkedIn_page_url: string;
  twitter: string;
}

type FormValidationErrors = {
  [K in keyof AboutFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof AboutFormData]: boolean;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const initialErrors: FormValidationErrors = {
  job_title: { error: false, message: "" },
  bio: { error: false, message: "" },
  website: { error: false, message: "" },
  linkedIn_page_url: { error: false, message: "" },
  twitter: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  job_title: false,
  bio: false,
  website: false,
  linkedIn_page_url: false,
  twitter: false,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileAboutEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  userInfo: UserInfoProfile;
  onConfirm: (data: AboutFormData) => Promise<void>;
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFormData = (userInfo: UserInfoProfile): AboutFormData => ({
  job_title: userInfo.job_title || "",
  bio: userInfo.about || "",
  website: userInfo.social_profiles?.website || "",
  linkedIn_page_url: userInfo.social_profiles?.linkedIn_page_url || "",
  twitter: userInfo.social_profiles?.twitter || "",
});

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileAboutEditModal({
  isOpen,
  onClose,
  userInfo,
  onConfirm,
  loading,
}: UserProfileAboutEditModalProps) {
  const [formData, setFormData] = useState<AboutFormData>(() =>
    toFormData(userInfo)
  );
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const prevIsOpenRef = useRef<boolean>(false);

  // Initialize local form data only when modal transitions from closed to open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData(toFormData(userInfo));
      setErrors(initialErrors);
      setTouched(initialTouched);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, userInfo]);

  // ── Validation ──────────────────────────────────────────────────────────────

  const validateUrl = (url: string) => {
    if (!url) return true;
    try {
      const u = new URL(url.startsWith("http") ? url : `https://${url}`);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  };

  const validateField = (field: keyof FormValidationErrors, value: string) => {
    const setError = (msg: string) =>
      setErrors((prev) => ({
        ...prev,
        [field]: { error: !!msg, message: msg },
      }));

    switch (field) {
      case "job_title":
        if (value.length > 100)
          return setError("Job title must be 100 characters or fewer");
        return setError("");
      case "bio":
        if (value.length > 2000)
          return setError("Bio must be 2000 characters or fewer");
        return setError("");
      case "website":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      case "linkedIn_page_url":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      case "twitter":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      default:
        return setError("");
    }
  };

  const validateAll = (data: AboutFormData): boolean => {
    (Object.keys(data) as (keyof FormValidationErrors)[]).forEach((f) =>
      validateField(f, data[f])
    );
    return (
      data.job_title.length <= 100 &&
      data.bio.length <= 2000 &&
      validateUrl(data.website) &&
      validateUrl(data.linkedIn_page_url) &&
      validateUrl(data.twitter)
    );
  };

  const handleBlur = (field: keyof FormTouchedFields) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formData[field]);
  };

  const handleChange = (field: keyof AboutFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const hasFormChanges = () => {
    const original = toFormData(userInfo);
    return (Object.keys(formData) as (keyof AboutFormData)[]).some(
      (k) => (formData[k] || "") !== (original[k] || "")
    );
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(
      Object.keys(formData).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {} as FormTouchedFields
      )
    );
    if (!validateAll(formData)) return;
    await onConfirm(formData);
  };

  // ── Close ───────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setFormData(toFormData(userInfo));
    setErrors(initialErrors);
    setTouched(initialTouched);
    onClose();
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit About"
      size="xl"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="w-full sm:w-auto order-2 sm:order-1"
          />
          <Button
            title="Save"
            variant="secondary"
            size="large"
            type="submit"
            form="about-form"
            disabled={loading || !hasFormChanges()}
            className="w-full sm:w-auto order-1 sm:order-2"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="about-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <TextField
            label="Job Title"
            fullWidth
            showCounter
            maxLength={100}
            value={formData.job_title}
            onChange={(e) => handleChange("job_title", e.target.value)}
            onBlur={() => handleBlur("job_title")}
            error={touched.job_title && errors.job_title.error}
            helperText={touched.job_title ? errors.job_title.message : ""}
          />
          <TextField
            label="Bio"
            fullWidth
            multiple
            rows={5}
            showCounter
            maxLength={2000}
            value={formData.bio}
            onChange={(e) => handleChange("bio", e.target.value)}
            onBlur={() => handleBlur("bio")}
            error={touched.bio && errors.bio.error}
            helperText={touched.bio ? errors.bio.message : ""}
          />

          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Online Presence
            </p>
            <div className="flex flex-col gap-4">
              <TextField
                label="Website"
                fullWidth
                placeholder="https://yourwebsite.com"
                value={formData.website}
                onChange={(e) => handleChange("website", e.target.value)}
                onBlur={() => handleBlur("website")}
                error={touched.website && errors.website.error}
                helperText={touched.website ? errors.website.message : ""}
              />
              <TextField
                label="LinkedIn"
                fullWidth
                placeholder="https://linkedin.com/in/yourprofile"
                value={formData.linkedIn_page_url}
                onChange={(e) =>
                  handleChange("linkedIn_page_url", e.target.value)
                }
                onBlur={() => handleBlur("linkedIn_page_url")}
                error={
                  touched.linkedIn_page_url && errors.linkedIn_page_url.error
                }
                helperText={
                  touched.linkedIn_page_url
                    ? errors.linkedIn_page_url.message
                    : ""
                }
              />
              <TextField
                label="Twitter / X"
                fullWidth
                placeholder="https://twitter.com/yourhandle"
                value={formData.twitter}
                onChange={(e) => handleChange("twitter", e.target.value)}
                onBlur={() => handleBlur("twitter")}
                error={touched.twitter && errors.twitter.error}
                helperText={touched.twitter ? errors.twitter.message : ""}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
