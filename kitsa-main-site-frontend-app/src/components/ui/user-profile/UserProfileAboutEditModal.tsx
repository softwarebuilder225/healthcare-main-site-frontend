"use client";

import React, { useState, useEffect, useRef } from "react";
import { FileText } from "lucide-react";
import RichTextEditor from "@/components/ui/RichTextEditor";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import TextField from "@/components/ui/TextField";
import Modal from "@/components/ui/Modal";
import { UserAnswer } from '@/types/user';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AboutFormData {
  personal_bio?: string;
  website_url?: string;
  linkedin_profile_url?: string;
  twitter_profile_url?: string;
}

type FormValidationErrors = {
  [K in keyof AboutFormData]: { error: boolean; message: string };
};

type FormTouchedFields = {
  [K in keyof AboutFormData]: boolean;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const initialErrors: FormValidationErrors = {
  personal_bio: { error: false, message: "" },
  website_url: { error: false, message: "" },
  linkedin_profile_url: { error: false, message: "" },
  twitter_profile_url: { error: false, message: "" },
};

const initialTouched: FormTouchedFields = {
  personal_bio: false,
  website_url: false,
  linkedin_profile_url: false,
  twitter_profile_url: false,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileAboutEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (data: Partial<AboutFormData>) => Promise<void>;
  loading: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toFormData = (answers: UserAnswer): AboutFormData => ({
  personal_bio: answers?.basic_information?.personal_bio ?? "",
  website_url: answers?.social_profiles?.website_url ?? "",
  linkedin_profile_url: answers?.social_profiles?.linkedin_profile_url ?? "",
  twitter_profile_url: answers?.social_profiles?.twitter_profile_url ?? "",
});

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileAboutEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
}: UserProfileAboutEditModalProps) {
  const [formData, setFormData] = useState<AboutFormData>(() =>
    toFormData(answers)
  );
  const [errors, setErrors] = useState<FormValidationErrors>(initialErrors);
  const [touched, setTouched] = useState<FormTouchedFields>(initialTouched);

  const prevIsOpenRef = useRef<boolean>(false);

  // Initialize local form data only when modal transitions from closed to open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData(toFormData(answers));
      setErrors(initialErrors);
      setTouched(initialTouched);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, answers]);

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

  const validateField = (field: keyof FormValidationErrors, value: string = "") => {
    const setError = (msg: string) =>
      setErrors((prev) => ({
        ...prev,
        [field]: { error: !!msg, message: msg },
      }));

    switch (field) {
      case "personal_bio": {
        const plain = value.replace(/<[^>]*>/g, "");
        if (plain.length > 2000)
          return setError("Bio must be 2000 characters or fewer");
        return setError("");
      }
      case "website_url":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      case "linkedin_profile_url":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      case "twitter_profile_url":
        return setError(validateUrl(value) ? "" : "Must be a valid URL");
      default:
        return setError("");
    }
  };

  const validateAll = (data: AboutFormData): boolean => {
    (Object.keys(data) as (keyof AboutFormData)[]).forEach((f) =>
      validateField(f, data[f])
    );
    return (
      (data.personal_bio?.replace(/<[^>]*>/g, "").length ?? 0) <= 2000 &&
      validateUrl(data.website_url ?? "") &&
      validateUrl(data.linkedin_profile_url ?? "") &&
      validateUrl(data.twitter_profile_url ?? "")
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
    const original = toFormData(answers);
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

    const original = toFormData(answers);
    const changedFields = (Object.keys(formData) as (keyof AboutFormData)[])
      .filter((k) => (formData[k] || "") !== (original[k] || ""))
      .reduce((acc, k) => ({ ...acc, [k]: formData[k] }), {} as Partial<AboutFormData>);

    await onConfirm(changedFields);
  };

  // ── Close ───────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setFormData(toFormData(answers));
    setErrors(initialErrors);
    setTouched(initialTouched);
    onClose();
  };

  const hasExisting = !!answers?.basic_information?.personal_bio?.trim();
  const modalTitle = hasExisting ? "Edit About" : "Add About";

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      subtitle="Share a short summary of your background, focus areas, and interests."
      headerIcon={<FileText className="h-5 w-5" />}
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
            form="about-form"
            disabled={loading || !hasFormChanges()}
            className="rounded-full px-6 min-w-[130px]"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="about-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">About you</label>
            <RichTextEditor
              value={formData.personal_bio ?? ""}
              onChange={(html) => handleChange("personal_bio", html)}
              placeholder="Share a short summary of your background, focus areas, and interests..."
              maxLength={2000}
              showCounter
              disabled={loading}
            />
            {touched.personal_bio && errors.personal_bio?.error && (
              <p className="text-xs text-destructive">{errors.personal_bio.message}</p>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-semibold text-foreground mb-3">
              Online Presence
            </p>
            <div className="flex flex-col gap-4">
              <TextField
                label="Website"
                fullWidth
                placeholder="https://yourwebsite.com"
                value={formData.website_url}
                onChange={(e) => handleChange("website_url", e.target.value)}
                onBlur={() => handleBlur("website_url")}
                error={touched.website_url && errors.website_url?.error}
                helperText={touched.website_url ? errors.website_url?.message : ""}
              />
              <TextField
                label="LinkedIn"
                fullWidth
                placeholder="https://linkedin.com/in/yourprofile"
                value={formData.linkedin_profile_url}
                onChange={(e) => handleChange("linkedin_profile_url", e.target.value)}
                onBlur={() => handleBlur("linkedin_profile_url")}
                error={touched.linkedin_profile_url && errors.linkedin_profile_url?.error}
                helperText={touched.linkedin_profile_url ? errors.linkedin_profile_url?.message : ""}
              />
              <TextField
                label="Twitter / X"
                fullWidth
                placeholder="https://twitter.com/yourhandle"
                value={formData.twitter_profile_url}
                onChange={(e) => handleChange("twitter_profile_url", e.target.value)}
                onBlur={() => handleBlur("twitter_profile_url")}
                error={touched.twitter_profile_url && errors.twitter_profile_url?.error}
                helperText={touched.twitter_profile_url ? errors.twitter_profile_url?.message : ""}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
