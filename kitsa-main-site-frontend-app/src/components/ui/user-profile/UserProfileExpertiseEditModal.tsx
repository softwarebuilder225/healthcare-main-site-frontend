"use client";

import React, { useState, useEffect, useRef } from "react";
const uuidv4 = () => crypto.randomUUID();
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Modal from "@/components/ui/Modal";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import {
  DeleteOutlined,
  PlusOutlined,
  LinkOutlined,
  FileOutlined,
  PictureOutlined,
} from "@ant-design/icons";
import { UserAnswer } from "@/types/user";
import { CertificationEntry } from "@/types/user-profile";

// ─── Types ────────────────────────────────────────────────────────────────────

type TagOption = { label: string; value: string };
type MediaType = "link" | "image" | "document";
type MediaView = null | "menu" | "input";

interface ExpertiseFormData {
  specializations: TagOption[];
  languages: TagOption[];
  skills: TagOption[];
  certifications: CertificationEntry[];
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserProfileExpertiseEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  answers: UserAnswer;
  onConfirm: (data: ExpertiseFormData) => Promise<void>;
  loading: boolean;
  availableSpecializations?: string[];
  availableLanguages?: string[];
  availableSkills?: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 80 }, (_, i) => currentYear + 10 - i);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toTagOptions = (items: string[] | undefined): TagOption[] =>
  (items || []).map((v) => ({ label: v, value: v }));

const toCertEntries = (
  items: CertificationEntry[] | undefined
): CertificationEntry[] =>
  items && items.length > 0 ? items : [emptyCert()];

function emptyCert(): CertificationEntry {
  return { id: uuidv4(), name: "" };
}

const toFormData = (answers: UserAnswer): ExpertiseFormData => ({
  specializations: toTagOptions(answers?.team_expertise?.personal_specializations),
  languages: toTagOptions(answers?.team_expertise?.personal_languages),
  skills: toTagOptions(answers?.team_expertise?.personal_skills),
  certifications: toCertEntries(
    answers?.team_expertise?.personal_certifications as CertificationEntry[] | undefined
  ),
});

// ─── SkillsSection ────────────────────────────────────────────────────────────

function SkillsSection({
  itemId,
  skills,
  onSkillsChange,
}: {
  itemId: string;
  skills: string[];
  onSkillsChange: (id: string, skills: string[]) => void;
}) {
  const [showSelect, setShowSelect] = React.useState(skills.length > 0);
  const options = skills.map((s) => ({ value: s, label: s }));
  const value = skills.map((s) => ({ value: s, label: s }));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-semibold text-gray-900">Skills</p>
      <p className="text-sm text-gray-500">
        Associate at least 1 skill to this license or certification. It&apos;ll also appear in your Skills section.
      </p>
      {showSelect ? (
        <CreatableAutocomplete
          isMulti
          options={options}
          value={value}
          placeholder="Skill (ex: Project Management)"
          onChange={(selected: any) => {
            const names = (selected ?? []).map((s: any) => s.value);
            onSkillsChange(itemId, names);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowSelect(true)}
          className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-500 rounded-full hover:bg-blue-50 transition-colors"
        >
          <PlusOutlined style={{ fontSize: "11px" }} />
          Add skill
        </button>
      )}
    </div>
  );
}

// ─── MediaSection ─────────────────────────────────────────────────────────────

function MediaSection({
  itemId,
  media,
  onMediaChange,
}: {
  itemId: string;
  media: string[];
  onMediaChange: (id: string, media: string[]) => void;
}) {
  const [view, setView] = React.useState<MediaView>(null);
  const [pendingUrl, setPendingUrl] = React.useState("");
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const documentInputRef = React.useRef<HTMLInputElement>(null);

  const menuItems: { type: MediaType; label: string; icon: React.ReactNode }[] = [
    { type: "link", label: "Add a link", icon: <LinkOutlined /> },
    { type: "image", label: "Add an image", icon: <PictureOutlined /> },
    { type: "document", label: "Add a document", icon: <FileOutlined /> },
  ];

  const handleMenuClick = (type: MediaType) => {
    if (type === "image") {
      setView(null);
      imageInputRef.current?.click();
    } else if (type === "document") {
      setView(null);
      documentInputRef.current?.click();
    } else {
      setPendingUrl("");
      setView("input");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onMediaChange(itemId, [...media, objectUrl]);
    e.target.value = "";
  };

  const handleAdd = () => {
    const trimmed = pendingUrl.trim();
    if (!trimmed) return;
    onMediaChange(itemId, [...media, trimmed]);
    setPendingUrl("");
    setView(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
      <input ref={documentInputRef} type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt" className="hidden" onChange={handleFileChange} />

      <p className="text-base font-semibold text-gray-900">Media</p>
      <p className="text-sm text-gray-500">
        Add media like images, documents, sites or presentations (up to 50).{" "}
        <span className="text-blue-600 cursor-pointer hover:underline">Learn more about media file types supported</span>
      </p>

      {media.map((url, i) => (
        <div key={i} className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2">
          <LinkOutlined className="text-gray-400 flex-shrink-0" />
          <span className="flex-1 text-sm text-gray-700 truncate">{url}</span>
          <button
            type="button"
            onClick={() => onMediaChange(itemId, media.filter((_, j) => j !== i))}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
          >
            <DeleteOutlined style={{ fontSize: "13px" }} />
          </button>
        </div>
      ))}

      {view !== "input" && (
        <div className="relative self-start">
          {view === "menu" && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setView(null)} />
              <div className="absolute left-0 bottom-[calc(100%+6px)] z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[200px]">
                {menuItems.map(({ type, label, icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleMenuClick(type)}
                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-500 text-base">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => setView(view === "menu" ? null : "menu")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-500 rounded-full hover:bg-blue-50 transition-colors"
          >
            <PlusOutlined style={{ fontSize: "12px" }} />
            Add media
          </button>
        </div>
      )}

      {view === "input" && (
        <div className="flex flex-col gap-3 border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Paste or type a link to an article, file or video.</p>
          <div className="flex items-center gap-2">
            <input
              type="url"
              autoFocus
              value={pendingUrl}
              onChange={(e) => setPendingUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
              placeholder="https://"
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!pendingUrl.trim()}
              className="px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-40 transition-colors"
            >
              Add
            </button>
          </div>
          <button
            type="button"
            onClick={() => setView(null)}
            className="self-start text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
}

// ─── CertificationForm (single entry) ────────────────────────────────────────

function CertificationForm({
  cert,
  onChange,
  onRemove,
  showRemove,
}: {
  cert: CertificationEntry;
  onChange: (id: string, field: keyof CertificationEntry, value: any) => void;
  onRemove: (id: string) => void;
  showRemove: boolean;
}) {
  const issueYear = cert.issue_date ? parseInt(cert.issue_date.split("-")[0], 10) : undefined;

  const getMonth = (dateStr?: string) =>
    dateStr ? String(parseInt(dateStr.split("-")[1] ?? "0", 10)) : "";
  const getYear = (dateStr?: string) => dateStr?.split("-")[0] ?? "";
  const combineDate = (m: string, y: string) => {
    if (!y) return "";
    const mm = m ? String(m).padStart(2, "0") : "00";
    return `${y}-${mm}`;
  };

  return (
    <div className="flex flex-col gap-4 pt-4 border-t border-gray-100 first:border-t-0 first:pt-0">
      {showRemove && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onRemove(cert.id)}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            <DeleteOutlined style={{ fontSize: "13px" }} />
            Remove
          </button>
        </div>
      )}

      {/* Name */}
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700">Name<span className="text-red-500">*</span></label>
        <input
          type="text"
          value={cert.name}
          onChange={(e) => onChange(cert.id, "name", e.target.value)}
          placeholder="Ex: Microsoft certified network associate security"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Issuing organization */}
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700">Issuing organization<span className="text-red-500">*</span></label>
        <input
          type="text"
          value={cert.issuer ?? ""}
          onChange={(e) => onChange(cert.id, "issuer", e.target.value)}
          placeholder="Ex: Microsoft"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Issue date */}
      <div className="flex flex-col gap-1">
        <p className="text-sm text-gray-700">Issue date</p>
        <div className="flex gap-4">
          <div className="flex flex-col gap-0.5 flex-1">
            <span className="text-xs text-gray-500">Month</span>
            <select
              value={getMonth(cert.issue_date)}
              onChange={(e) => onChange(cert.id, "issue_date", combineDate(e.target.value, getYear(cert.issue_date)))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">Month</option>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-0.5 flex-1">
            <span className="text-xs text-gray-500">Year</span>
            <select
              value={getYear(cert.issue_date)}
              onChange={(e) => onChange(cert.id, "issue_date", combineDate(getMonth(cert.issue_date), e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">Year</option>
              {YEARS.map((y) => <option key={y} value={String(y)}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Expiration date */}
      <div className="flex flex-col gap-1">
        <p className="text-sm text-gray-700">Expiration date</p>
        <div className="flex gap-4">
          <div className="flex flex-col gap-0.5 flex-1">
            <span className="text-xs text-gray-500">Month</span>
            <select
              value={getMonth(cert.expiry_date)}
              onChange={(e) => onChange(cert.id, "expiry_date", combineDate(e.target.value, getYear(cert.expiry_date)))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">Month</option>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-0.5 flex-1">
            <span className="text-xs text-gray-500">Year</span>
            <select
              value={getYear(cert.expiry_date)}
              onChange={(e) => onChange(cert.id, "expiry_date", combineDate(getMonth(cert.expiry_date), e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
            >
              <option value="">Year</option>
              {(issueYear ? YEARS.filter((y) => y >= issueYear) : YEARS).map((y) => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Credential ID */}
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700">Credential ID</label>
        <input
          type="text"
          value={cert.credential_id ?? ""}
          onChange={(e) => onChange(cert.id, "credential_id", e.target.value)}
          maxLength={80}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <span className="text-xs text-gray-400 text-right">{(cert.credential_id ?? "").length}/80</span>
      </div>

      {/* Credential URL */}
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700">Credential URL</label>
        <input
          type="text"
          value={cert.credential_url ?? ""}
          onChange={(e) => onChange(cert.id, "credential_url", e.target.value)}
          placeholder="https://"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Skills */}
      <SkillsSection
        itemId={cert.id}
        skills={cert.skills ?? []}
        onSkillsChange={(id, skills) => onChange(id, "skills", skills)}
      />

      {/* Media */}
      <MediaSection
        itemId={cert.id}
        media={cert.media ?? []}
        onMediaChange={(id, media) => onChange(id, "media", media)}
      />
    </div>
  );
}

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
}: UserProfileExpertiseEditModalProps) {
  const [formData, setFormData] = useState<ExpertiseFormData>(() =>
    toFormData(answers)
  );

  const prevIsOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData(toFormData(answers));
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, answers]);

  // ── Cert helpers ─────────────────────────────────────────────────────────

  const handleCertChange = (
    id: string,
    field: keyof CertificationEntry,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    }));
  };

  const handleCertRemove = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  const handleAddCert = () => {
    setFormData((prev) => ({
      ...prev,
      certifications: [...prev.certifications, emptyCert()],
    }));
  };

  // ── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = {
      ...formData,
      certifications: formData.certifications.filter((c) => c.name.trim()),
    };
    await onConfirm(cleaned);
  };

  // ── Close ────────────────────────────────────────────────────────────────

  const handleClose = () => {
    setFormData(toFormData(answers));
    onClose();
  };

  const existingCerts = answers?.team_expertise?.personal_certifications as CertificationEntry[] | undefined;
  const hasExisting = existingCerts && existingCerts.some((c) => c.name?.trim());
  const modalTitle = hasExisting ? "Edit license or certification" : "Add license or certification";

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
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
            disabled={loading}
            className="w-full sm:w-auto order-1 sm:order-2"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <form id="expertise-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-6">

          {/* ── Licenses & Certifications ────────────────────────────────── */}
          <div className="flex flex-col gap-4">
            {formData.certifications.map((cert) => (
              <CertificationForm
                key={cert.id}
                cert={cert}
                onChange={handleCertChange}
                onRemove={handleCertRemove}
                showRemove={formData.certifications.length > 1 || cert.name.trim().length > 0}
              />
            ))}

            <button
              type="button"
              onClick={handleAddCert}
              className="mt-2 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              <PlusOutlined style={{ fontSize: "13px" }} />
              Add license or certification
            </button>
          </div>

        </div>
      </form>
    </Modal>
  );
}
