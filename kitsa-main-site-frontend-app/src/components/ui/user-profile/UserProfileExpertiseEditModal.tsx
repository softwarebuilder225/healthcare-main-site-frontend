"use client";

import React, { useState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { UserAnswer } from '@/types/user';

// ─── Types ────────────────────────────────────────────────────────────────────

type TagOption = { label: string; value: string };

interface ExpertiseFormData {
  specializations: TagOption[];
  languages: TagOption[];
  skills: TagOption[];
  certifications: TagOption[];
}

type CertificationErrors = {
  name: string;
  issuer: string;
};

type FormErrors = Record<string, CertificationErrors>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileExpertiseEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (data: ExpertiseFormData) => Promise<void>;
  loading: boolean;
  // Optional available options for autocomplete suggestions
  availableSpecializations?: string[];
  availableLanguages?: string[];
  availableSkills?: string[];
  availableCertifications?: string[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toTagOptions = (items: string[] | undefined): TagOption[] =>
  (items || []).map((v) => ({ label: v, value: v }));

const toFormData = (answers: UserAnswer): ExpertiseFormData => ({
  specializations: toTagOptions(answers?.team_expertise?.personal_specializations),
  languages: toTagOptions(answers?.team_expertise?.personal_languages),
  skills: toTagOptions(answers?.team_expertise?.personal_skills),
  certifications: toTagOptions(answers?.team_expertise?.personal_certifications),
});

const tagOptionsEqual = (a: TagOption[], b: TagOption[]) =>
  a.length === b.length && a.every((v, i) => v.value === b[i].value);

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserProfileExpertiseEditModal({
  isOpen,
  onClose,
  answers,
  onConfirm,
  loading,
  availableSpecializations = [],
  availableLanguages = [],
  availableSkills = [],
  availableCertifications = [],
}: UserProfileExpertiseEditModalProps) {
  const [formData, setFormData] = useState<ExpertiseFormData>(() =>
    toFormData(answers)
  );
  const [certErrors, setCertErrors] = useState<FormErrors>({});
  const [certTouched, setCertTouched] = useState<
    Record<string, Record<string, boolean>>
  >({});

  const prevIsOpenRef = useRef<boolean>(false);

  // Initialize only when modal transitions from closed → open
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData(toFormData(answers));
      setCertErrors({});
      setCertTouched({});
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, answers]);

  // ── Change detection ─────────────────────────────────────────────────────

  const getChangedFields = (): Partial<ExpertiseFormData> => {
    const original = toFormData(answers);
    const changed: Partial<ExpertiseFormData> = {};

    if (!tagOptionsEqual(formData.specializations, original.specializations))
      changed.specializations = formData.specializations;
    if (!tagOptionsEqual(formData.languages, original.languages))
      changed.languages = formData.languages;
    if (!tagOptionsEqual(formData.skills, original.skills))
      changed.skills = formData.skills;
    if (!tagOptionsEqual(formData.certifications, original.certifications))
      changed.certifications = formData.certifications;

    return changed;
  };

  const hasFormChanges = () => Object.keys(getChangedFields()).length > 0;

  // ── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onConfirm(formData);
  };

  // ── Close ────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setFormData(toFormData(answers));
    setCertErrors({});
    setCertTouched({});
    onClose();
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Expertise & Skills"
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
            form="expertise-form"
            disabled={loading || !hasFormChanges()}
            className="w-full sm:w-auto order-1 sm:order-2"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="expertise-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">
          {/* ── Specializations ─────────────────────────────────────────── */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              Specializations
            </p>
            <CreatableAutocomplete
              isMulti
              options={availableSpecializations.map((s) => ({
                label: s,
                value: s,
              }))}
              value={formData.specializations}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  specializations: selected || [],
                }))
              }
              placeholder="Add specializations..."
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>

          {/* ── Languages ───────────────────────────────────────────────── */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Languages</p>
            <CreatableAutocomplete
              isMulti
              options={availableLanguages.map((l) => ({
                label: l,
                value: l,
              }))}
              value={formData.languages}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  languages: selected || [],
                }))
              }
              placeholder="Add languages..."
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>

          {/* ── Skills ──────────────────────────────────────────────────── */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Skills</p>
            <CreatableAutocomplete
              isMulti
              options={availableSkills.map((s) => ({ label: s, value: s }))}
              value={formData.skills}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  skills: selected || [],
                }))
              }
              placeholder="Add skills..."
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>

          {/* ── Certifications ──────────────────────────────────────────── */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Certifications & Licenses
            </p>
            <CreatableAutocomplete
              isMulti
              options={availableCertifications.map((c) => ({
                label: c,
                value: c,
              }))}
              value={formData.certifications}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  certifications: selected || [],
                }))
              }
              placeholder="Add certifications..."
              fullWidth
              menuPortalTarget={
                typeof document !== "undefined" ? document.body : null
              }
              styles={{
                menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
              }}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
