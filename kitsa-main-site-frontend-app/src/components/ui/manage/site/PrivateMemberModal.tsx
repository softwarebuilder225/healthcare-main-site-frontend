"use client";
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { LoadingOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { PrivateContact } from "@/types/sites/profile";

interface PrivateMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: PrivateContact) => Promise<void>;
  currentData: PrivateContact | null;
  loading?: boolean;
}

const EMPTY_FORM = {
  first_name: "",
  last_name: "",
  middle_name: "",
  title: "",
  job_title: "",
  role: "",
  email: "",
  phone: "",
  mobile_phone: "",
  department: "",
  notes: "",
};

export default function PrivateMemberModal({
  isOpen,
  onClose,
  onConfirm,
  currentData,
  loading = false,
}: PrivateMemberModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!currentData;

  useEffect(() => {
    if (isOpen) {
      if (currentData) {
        setForm({
          first_name: currentData.first_name || "",
          last_name: currentData.last_name || "",
          middle_name: currentData.middle_name || "",
          title: currentData.title || "",
          job_title: currentData.job_title || "",
          role: currentData.role || "",
          email: currentData.email || "",
          phone: currentData.phone || "",
          mobile_phone: currentData.mobile_phone || "",
          department: currentData.department || "",
          notes: currentData.notes || "",
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
    }
  }, [isOpen, currentData]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.first_name.trim()) {
      newErrors.first_name = "First name is required.";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      newErrors.email = "Please enter a valid email address.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof typeof EMPTY_FORM, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onConfirm({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      middle_name: form.middle_name.trim() || null,
      title: form.title.trim(),
      job_title: form.job_title.trim() || null,
      role: form.role.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      mobile_phone: form.mobile_phone.trim() || null,
      department: form.department.trim() || null,
      notes: form.notes.trim() || null,
      qualifications: currentData?.qualifications ?? {},
      social_profiles: currentData?.social_profiles ?? {},
      cv_url: currentData?.cv_url ?? null,
      cv_filename: currentData?.cv_filename ?? null,
      cv_info: currentData?.cv_info ?? [],
      tags: currentData?.tags ?? [],
      external_references: currentData?.external_references ?? {},
    } as PrivateContact);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) handleSubmit();
    if (e.key === "Escape" && !loading) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={!loading ? onClose : undefined}
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 z-10 flex flex-col max-h-[90vh]"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Icon icon="tabler:lock" className="w-4 h-4 text-[#133882]" />
            <h2 className="text-base font-semibold text-gray-800">
              {isEditing ? "Edit Team Member" : "Add Team Member"}
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <Icon icon="tabler:x" className="w-5 h-5" />
          </button>
        </div>

        {/* Private notice */}
        <p className="text-xs text-gray-400 px-6 pb-4 flex items-center gap-1 flex-shrink-0">
          <Icon icon="tabler:eye-off" className="w-3.5 h-3.5 flex-shrink-0" />
          This information is private — visible only to sponsors &amp; Kitsa
          admins.
        </p>

        {/* Scrollable Fields */}
        <div className="overflow-y-auto px-6 pb-2 flex-1">
          <div className="space-y-4">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="First Name *"
                id="member-first-name"
                placeholder="e.g. Jane"
                value={form.first_name}
                onChange={(e) => handleChange("first_name", e.target.value)}
                error={!!errors.first_name}
                helperText={errors.first_name}
                disabled={loading}
                required
              />
              <TextField
                label="Last Name *"
                id="member-last-name"
                placeholder="e.g. Smith"
                value={form.last_name}
                onChange={(e) => handleChange("last_name", e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <TextField
              label="Middle Name"
              id="member-middle-name"
              placeholder="e.g. Ann"
              value={form.middle_name}
              onChange={(e) => handleChange("middle_name", e.target.value)}
              disabled={loading}
            />

            {/* Title / Credentials */}
            <TextField
              label="Title / Credentials *"
              id="member-title"
              placeholder="e.g. Dr., MD, PhD"
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              disabled={loading}
              required
            />

            {/* Role / Job Title row */}
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Role *"
                id="member-role"
                placeholder="e.g. Principal Investigator"
                value={form.role}
                onChange={(e) => handleChange("role", e.target.value)}
                disabled={loading}
                required
              />
              <TextField
                label="Job Title"
                id="member-job-title"
                placeholder="e.g. Site Director"
                value={form.job_title}
                onChange={(e) => handleChange("job_title", e.target.value)}
                disabled={loading}
              />
            </div>

            <TextField
              label="Department *"
              id="member-department"
              placeholder="e.g. Clinical Research"
              value={form.department}
              onChange={(e) => handleChange("department", e.target.value)}
              disabled={loading}
              required
            />

            {/* Contact row */}
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Email"
                id="member-email"
                type="email"
                placeholder="e.g. jane@site.org"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                error={!!errors.email}
                helperText={errors.email}
                disabled={loading}
              />
              <TextField
                label="Phone *"
                id="member-phone"
                placeholder="e.g. +1 (555) 000-0000"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <TextField
              label="Mobile Phone *"
              id="member-mobile-phone"
              placeholder="e.g. +1 (555) 111-2222"
              value={form.mobile_phone}
              onChange={(e) => handleChange("mobile_phone", e.target.value)}
              disabled={loading}
              required
            />

            <TextField
              label="Notes"
              id="member-notes"
              placeholder="Any additional notes..."
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 flex-shrink-0">
          <Button
            title="Cancel"
            type="button"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={isEditing ? "Save Changes" : "Add Member"}
            variant="primary"
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            endIcon={loading ? <LoadingOutlined /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
