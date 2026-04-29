import React, { useEffect, useMemo, useState } from "react";
import {
  MailOutlined,
  PhoneOutlined,
  MobileOutlined,
  FileTextOutlined,
  EyeOutlined,
  UserOutlined,
  FileOutlined,
  PlusOutlined,
  DeleteOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import {
  addSiteSelectionSiteTeamMember,
  editSiteSelectionSiteTeamMember,
} from "@/app/api/site-selection";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { validateEmail } from "@/utils";
interface TeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamMember: any | null;
  mode?: "add" | "edit" | "detail";
  siteSelectionSiteId?: number | string;
  trialId?: number | string;
  moduleId?: number | string;
  onSaved?: () => void | Promise<void>;
}

// Validation schemas aligned with attached Add/Edit modals
const addSchema = Yup.object({
  first_name: Yup.string().trim().min(1, "First name is required").max(100, "First name must not exceed 100 characters").required("First name is required"),
  last_name: Yup.string().trim().min(1, "Last name is required").max(100, "Last name must not exceed 100 characters").required("Last name is required"),
  role: Yup.string().trim().min(1, "Role is required").max(100, "Role must not exceed 100 characters").required("Role is required"),
  middle_name: Yup.string().trim().max(100, "Middle name must not exceed 100 characters").optional(),
  title: Yup.string().trim().max(255, "Title must not exceed 255 characters").optional(),
  email: Yup.string()
    .test("email-format", "Must be a valid email address", (value) => {
      if (!value) return true;
      return validateEmail(value);
    })
    .optional(),
  phone: Yup.string().trim().max(50, "Phone must not exceed 50 characters").optional(),
  mobile_phone: Yup.string().trim().max(50, "Mobile phone must not exceed 50 characters").optional(),
  department: Yup.string().trim().max(255, "Department must not exceed 255 characters").optional(),
  job_title: Yup.string().trim().max(255, "Job title must not exceed 255 characters").optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().trim().max(1000, "Notes must not exceed 1000 characters").optional(),
});

const editSchema = Yup.object({
  first_name: Yup.string().trim().min(1, "First name is required").max(100, "First name must not exceed 100 characters").required("First name is required"),
  last_name: Yup.string().trim().min(1, "Last name is required").max(100, "Last name must not exceed 100 characters").required("Last name is required"),
  role: Yup.string().trim().min(1, "Role is required").max(100, "Role must not exceed 100 characters").required("Role is required"),
  middle_name: Yup.string().trim().max(100, "Middle name must not exceed 100 characters").optional(),
  title: Yup.string().trim().max(255, "Title must not exceed 255 characters").optional(),
  email: Yup.string()
    .test("email-format", "Must be a valid email address", (value) => {
      if (!value) return true;
      return validateEmail(value);
    })
    .optional(),
  phone: Yup.string().trim().max(50, "Phone must not exceed 50 characters").optional(),
  mobile_phone: Yup.string().trim().max(50, "Mobile phone must not exceed 50 characters").optional(),
  department: Yup.string().trim().max(255, "Department must not exceed 255 characters").optional(),
  job_title: Yup.string().trim().max(255, "Job title must not exceed 255 characters").optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().trim().max(1000, "Notes must not exceed 1000 characters").optional(),
});

export default function TeamMemberModal({
  isOpen,
  onClose,
  teamMember,
  mode = "detail",
  siteSelectionSiteId,
  trialId,
  moduleId,
  onSaved,
}: TeamMemberModalProps) {
  const isDetail = mode === "detail";
  const isEdit = mode === "edit";
  const isAdd = mode === "add";

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    clearErrors,
  } = useForm<any>({
    resolver: yupResolver(isAdd ? addSchema : editSchema) as any,
    defaultValues: {
      first_name: "",
      last_name: "",
      role: "",
      middle_name: "",
      title: "",
      email: "",
      phone: "",
      mobile_phone: "",
      department: "",
      job_title: "",
      is_active: true,
      credentials: [] as string[],
      tags: [] as string[],
      notes: "",
    },
    mode: "onChange",
  });

  // Extra local state
  const [qualifications, setQualifications] = useState<string[]>([]);
  // Replace single LinkedIn string with dynamic list of key/value pairs
  type SocialEntry = { key: string; value: string };
  const [socialProfiles, setSocialProfiles] = useState<SocialEntry[]>([]);
  // REMOVE the old single string state:
  // const [socialProfile, setSocialProfile] = useState<string>("");

  const formValues = watch();

  // Seed form from teamMember (edit/detail) or reset for add
  useEffect(() => {
    if (!isOpen) return;

    if ((isEdit || isDetail) && teamMember) {
      // Prepare qualifications.education
      const qualificationsArray: string[] = [];
      if (teamMember.qualifications && typeof teamMember.qualifications === "object") {
        if (Array.isArray(teamMember.qualifications.education)) {
          qualificationsArray.push(...teamMember.qualifications.education);
        }
      }

      // Prepare social profiles into array of { key, value }
      const socialEntries: SocialEntry[] = [];
      if (teamMember.social_profiles && typeof teamMember.social_profiles === "object") {
        for (const [k, v] of Object.entries(teamMember.social_profiles)) {
          if (k && typeof v === "string" && v.trim().length > 0) {
            socialEntries.push({ key: k, value: v });
          }
        }
      }

      reset({
        first_name: teamMember.first_name || "",
        last_name: teamMember.last_name || "",
        role: teamMember.role || "",
        middle_name: teamMember.middle_name || "",
        title: teamMember.title || "",
        email: teamMember.email || "",
        phone: teamMember.phone || "",
        mobile_phone: teamMember.mobile_phone || "",
        department: teamMember.department || "",
        job_title: teamMember.job_title || "",
        is_active: teamMember.is_active !== undefined ? Boolean(teamMember.is_active) : true,
        credentials: Array.isArray(teamMember.credentials) ? teamMember.credentials : [],
        tags: Array.isArray(teamMember.tags) ? teamMember.tags : [],
        notes: teamMember.notes || "",
      });
      setQualifications(qualificationsArray);
      setSocialProfiles(socialEntries);
      clearErrors();
    } else if (isAdd) {
      reset({
        first_name: "",
        last_name: "",
        role: "",
        middle_name: "",
        title: "",
        email: "",
        phone: "",
        mobile_phone: "",
        department: "",
        job_title: "",
        is_active: true,
        credentials: [],
        tags: [],
        notes: "",
      });
      setQualifications([]);
      setSocialProfiles([]); // start empty
      clearErrors();
    }
  }, [isOpen, isAdd, isEdit, isDetail, teamMember, reset, clearErrors]);

  const onSubmit = async (data: any) => {
    try {
      if (!siteSelectionSiteId && (isAdd || isEdit)) {
        throw new Error("Site Selection Site ID is required");
      }
      const site_selection_site_id = typeof siteSelectionSiteId === "string" ? parseInt(siteSelectionSiteId) : Number(siteSelectionSiteId);
      const trial_id_num = typeof trialId === "string" ? parseInt(trialId) : Number(trialId);
      const module_id_num = typeof moduleId === "string" ? parseInt(moduleId) : Number(moduleId);

      // Convert dynamic fields to expected payload shapes
      const credentials = (data.credentials || []).filter((v: any) => v !== undefined) as string[];
      const tags = (data.tags || []).filter((v: any) => v !== undefined) as string[];

      const qualificationsObj: Record<string, string[]> = {};
      if (qualifications.length > 0) {
        qualificationsObj.education = qualifications.filter((q) => q.trim() !== "");
      }

      // Build social_profiles object from key/value pairs
      const socialProfilesObj: Record<string, string> = {};
      for (const entry of socialProfiles) {
        const k = (entry.key || "").trim();
        const v = (entry.value || "").trim();
        if (k && v) {
          socialProfilesObj[k] = v;
        }
      }

      if (isAdd) {
        await addSiteSelectionSiteTeamMember({
          site_selection_site_id,
          trial_id: trial_id_num,
          module_id: module_id_num,
          first_name: data.first_name.trim(),
          last_name: data.last_name.trim(),
          role: data.role.trim(),
          middle_name: data.middle_name?.trim() || undefined,
          title: data.title?.trim() || undefined,
          email: data.email?.trim() || undefined,
          phone: data.phone?.trim() || undefined,
          mobile_phone: data.mobile_phone?.trim() || undefined,
          department: data.department?.trim() || undefined,
          job_title: data.job_title?.trim() || undefined,
          is_active: Boolean(data.is_active),
          credentials: credentials.length ? credentials : undefined,
          qualifications: Object.keys(qualificationsObj).length ? qualificationsObj : undefined,
          social_profiles: Object.keys(socialProfilesObj).length ? socialProfilesObj : undefined,
          tags: tags.length ? tags : undefined,
          notes: data.notes?.trim() || undefined,
        });
        showSuccessToast("Contact added successfully");
      } else if (isEdit && teamMember) {
        await editSiteSelectionSiteTeamMember({
          team_member_id: Number(teamMember.id),
          trial_id: trial_id_num,
          module_id: module_id_num,
          first_name: data.first_name?.trim() || undefined,
          last_name: data.last_name?.trim() || undefined,
          role: data.role?.trim() || undefined,
          middle_name: data.middle_name?.trim() || undefined,
          title: data.title?.trim() || undefined,
          email: data.email?.trim() || undefined,
          phone: data.phone?.trim() || undefined,
          mobile_phone: data.mobile_phone?.trim() || undefined,
          department: data.department?.trim() || undefined,
          job_title: data.job_title?.trim() || undefined,
          is_active: data.is_active,
          credentials: credentials.length ? credentials : undefined,
          qualifications: Object.keys(qualificationsObj).length ? qualificationsObj : undefined,
          social_profiles: Object.keys(socialProfilesObj).length ? socialProfilesObj : undefined,
          tags: tags.length ? tags : undefined,
          notes: data.notes?.trim() || undefined,
        });
        showSuccessToast("Contact updated successfully");
      }

      if (onSaved) await onSaved();
      onClose();
    } catch (err: any) {
      console.error(err?.message || "Failed to save contact");
    }
  };

  // Helpers to manage social_profiles rows
  const addSocialRow = () => setSocialProfiles((rows) => [...rows, { key: "", value: "" }]);
  const updateSocialRow = (index: number, field: "key" | "value", val: string) =>
    setSocialProfiles((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: val } : r)));
  const removeSocialRow = (index: number) =>
    setSocialProfiles((rows) => rows.filter((_, i) => i !== index));

  // Detail view rendering (unchanged; already handles social_profiles dynamically)
  const renderDetail = () =>
    teamMember && (
      <div className="px-6 py-4">
        {/* Header Section */}
        <div className="pb-6 border-b border-border">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold text-foreground">
                  {teamMember.display_name || teamMember.full_name}
                </h3>
                {!teamMember.is_active && <Chip label="Inactive" status="error" />}
                {teamMember.__private && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-foreground font-semibold uppercase">
                    Private
                  </span>
                )}
              </div>

              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm text-muted-foreground">
                {teamMember.role && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium">Role:</span>
                    <Chip label={teamMember.role} status="primary" />
                  </div>
                )}
                {teamMember.job_title && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium">Job Title:</span>
                    <span className="truncate">{teamMember.job_title}</span>
                  </div>
                )}
                {teamMember.department && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium">Department:</span>
                    <span className="truncate">{teamMember.department}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="mt-6 space-y-4">
          <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <MailOutlined className="text-primary" />
            Contact Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {teamMember.email && (
              <div className="bg-background rounded-lg p-4 hover:bg-muted transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <MailOutlined className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      Email
                    </p>
                    <a
                      href={`mailto:${teamMember.email}`}
                      className="text-primary hover:text-primary font-medium truncate block"
                      title={teamMember.email}
                    >
                      {teamMember.email}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {teamMember.phone && (
              <div className="bg-background rounded-lg p-4 hover:bg-muted transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <PhoneOutlined className="text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      Phone
                    </p>
                    <a
                      href={`tel:${teamMember.phone}`}
                      className="text-green-600 hover:text-green-700 font-medium truncate block"
                      title={teamMember.phone}
                    >
                      {teamMember.phone}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {teamMember.mobile_phone && (
              <div className="bg-background rounded-lg p-4 hover:bg-muted transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MobileOutlined className="text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      Mobile
                    </p>
                    <a
                      href={`tel:${teamMember.mobile_phone}`}
                      className="text-purple-600 hover:text-purple-700 font-medium truncate block"
                      title={teamMember.mobile_phone}
                    >
                      {teamMember.mobile_phone}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Credentials Section */}
        {teamMember.credentials?.length > 0 && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <FileTextOutlined className="text-primary" />
              Credentials
            </h4>
            <div className="bg-background rounded-lg p-4">
              <div className="flex flex-wrap gap-2">
                {teamMember.credentials.map((cred: string, index: number) => (
                  <Chip key={index} label={cred} status="success" />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tags Section */}
        {teamMember.tags?.length > 0 && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <span className="text-primary">#</span>
              Tags
            </h4>
            <div className="bg-background rounded-lg p-4">
              <div className="flex flex-wrap gap-2">
                {teamMember.tags.map((tag: string, index: number) => (
                  <Chip key={index} label={`#${tag}`} status="tag" />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Notes Section */}
        {teamMember.notes && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <FileTextOutlined className="text-indigo-600" />
              Notes
            </h4>
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <p className="text-foreground whitespace-pre-wrap leading-relaxed text-sm">
                {teamMember.notes}
              </p>
            </div>
          </div>
        )}

        {/* Social and External Sections */}
        {Object.keys(teamMember.social_profiles || {}).length > 0 && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <UserOutlined className="text-primary" />
              Social Profiles
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(teamMember.social_profiles).map(([platform, url]: [string, any], index) => (
                <a
                  key={index}
                  href={String(url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-4 py-3 bg-background hover:bg-muted rounded-lg transition-colors border border-border group"
                >
                  <span className="capitalize font-medium text-foreground">{platform}</span>
                  <EyeOutlined className="text-primary group-hover:text-primary" />
                </a>
              ))}
            </div>
          </div>
        )}

        {Object.keys(teamMember.external_references || {}).length > 0 && (
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <FileOutlined className="text-primary" />
              External References
            </h4>
            <div className="bg-background rounded-lg p-4 border border-border">
              <div className="space-y-2">
                {Object.entries(teamMember.external_references).map(([key, value]: [string, any], index) => (
                  <div key={index} className="flex items-start justify-between py-2 border-b border-border last:border-0">
                    <span className="text-sm font-medium text-foreground capitalize">{key}:</span>
                    <span className="text-sm text-muted-foreground text-right max-w-[60%]">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );

  // Form view for add/edit (LinkedIn field removed; dynamic social profiles added)
  const renderForm = () => (
    <form
      className="px-6 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField
          label="First Name"
          fullWidth
          placeholder="e.g., John"
          required={isAdd || isEdit}
          disabled={isSubmitting}
          error={!!errors.first_name}
          helperText={(errors as any).first_name?.message}
          {...register("first_name")}
          onChange={(e) => register("first_name").onChange(e)}
        />

        <TextField
          label="Last Name"
          fullWidth
          placeholder="e.g., Doe"
          required={isAdd || isEdit}
          disabled={isSubmitting}
          error={!!errors.last_name}
          helperText={(errors as any).last_name?.message}
          {...register("last_name")}
          onChange={(e) => register("last_name").onChange(e)}
        />

        <TextField
          label="Middle Name"
          fullWidth
          placeholder="e.g., A"
          disabled={isSubmitting}
          error={!!errors.middle_name}
          helperText={(errors as any).middle_name?.message}
          {...register("middle_name")}
          onChange={(e) => register("middle_name").onChange(e)}
        />

        <TextField
          label="Title"
          fullWidth
          placeholder="e.g., Dr., Prof."
          disabled={isSubmitting}
          error={!!errors.title}
          helperText={(errors as any).title?.message}
          {...register("title")}
          onChange={(e) => register("title").onChange(e)}
        />

        <TextField
          label="Role"
          fullWidth
          placeholder="e.g., Principal Investigator"
          required={isAdd || isEdit}
          disabled={isSubmitting}
          error={!!errors.role}
          helperText={(errors as any).role?.message}
          {...register("role")}
          onChange={(e) => register("role").onChange(e)}
        />

        <TextField
          label="Email"
          type="email"
          fullWidth
          placeholder="e.g., jane.doe@example.com"
          disabled={isSubmitting}
          error={!!errors.email}
          helperText={(errors as any).email?.message}
          {...register("email")}
          onChange={(e) => register("email").onChange(e)}
        />

        <TextField
          label="Phone"
          fullWidth
          placeholder="e.g., +1-555-0100"
          disabled={isSubmitting}
          error={!!errors.phone}
          helperText={(errors as any).phone?.message}
          {...register("phone")}
          onChange={(e) => register("phone").onChange(e)}
        />

        <TextField
          label="Mobile Phone"
          fullWidth
          placeholder="e.g., +1-555-0101"
          disabled={isSubmitting}
          error={!!errors.mobile_phone}
          helperText={(errors as any).mobile_phone?.message}
          {...register("mobile_phone")}
          onChange={(e) => register("mobile_phone").onChange(e)}
        />

        <TextField
          label="Department"
          fullWidth
          placeholder="e.g., Oncology"
          disabled={isSubmitting}
          error={!!errors.department}
          helperText={(errors as any).department?.message}
          {...register("department")}
          onChange={(e) => register("department").onChange(e)}
        />

        <TextField
          label="Job Title"
          fullWidth
          placeholder="e.g., Chief Oncologist"
          disabled={isSubmitting}
          error={!!errors.job_title}
          helperText={(errors as any).job_title?.message}
          {...register("job_title")}
          onChange={(e) => register("job_title").onChange(e)}
        />

        <div className="flex items-center">
          <Checkbox
            label="Active"
            {...register("is_active")}
            defaultChecked={isAdd ? true : undefined}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <CreatableAutocomplete
          label="Credentials (MD, PhD, RN, etc.)"
          isMulti
          options={[]}
          value={(formValues.credentials || []).map((cred: string) => ({ value: cred, label: cred }))}
          onChange={(selected: any) => {
            const values = selected ? selected.map((i: any) => i.value).filter((v: any) => v !== undefined) : [];
            setValue("credentials", values, { shouldValidate: true, shouldDirty: true });
          }}
          placeholder="Add credentials (e.g., MD, PhD, RN)"
          fullWidth
          menuPortalTarget={typeof document !== "undefined" ? document.body : null}
          menuPosition="fixed"
        />

        <CreatableAutocomplete
          label="Tags (skills, expertise, etc.)"
          isMulti
          options={[]}
          value={(formValues.tags || []).map((tag: string) => ({ value: tag, label: tag }))}
          onChange={(selected: any) => {
            const values = selected ? selected.map((i: any) => i.value).filter((v: any) => v !== undefined) : [];
            setValue("tags", values, { shouldValidate: true, shouldDirty: true });
          }}
          placeholder="Add tags (e.g., oncology, clinical-trials)"
          fullWidth
          menuPortalTarget={typeof document !== "undefined" ? document.body : null}
          menuPosition="fixed"
        />

        <CreatableAutocomplete
          label="Educational Qualifications"
          isMulti
          options={[]}
          value={qualifications.map((q) => ({ value: q, label: q }))}
          onChange={(selected: any) => {
            const values = selected ? selected.map((i: any) => i.value).filter((v: any) => v !== undefined) : [];
            setQualifications(values);
          }}
          placeholder="Add educational qualifications (e.g., MBBS, MD)"
          fullWidth
          menuPortalTarget={typeof document !== "undefined" ? document.body : null}
          menuPosition="fixed"
        />

        {/* Social Profiles (dynamic key/value pairs) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-foreground">Social Profiles</label>
            <button
              type="button"
              onClick={addSocialRow}
              className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary/5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              <PlusOutlined style={{ fontSize: "10px" }} /> Add Profile
            </button>
          </div>

          {socialProfiles.length === 0 && (
            <div className="text-xs text-muted-foreground mb-2">No profiles added.</div>
          )}

          <div className="space-y-2">
            {socialProfiles.map((entry, idx) => (
              <div key={idx} className="grid grid-cols-6 gap-2">
                <div className="flex items-end col-span-2 w-full">
                  <TextField
                    label="Platform (e.g., linkedin, telegram, ...)"
                    placeholder="Platform key (e.g., linkedin)"
                    value={entry.key}
                    onChange={(e) => updateSocialRow(idx, "key", e.target.value)}
                    disabled={isSubmitting}
                    fullWidth
                  />
                </div>
                <div className="flex items-end col-span-3 w-full">
                  <TextField
                    label="URL"
                    placeholder="Profile URL (e.g., https://linkedin.com/in/username)"
                    value={entry.value}
                    onChange={(e) => updateSocialRow(idx, "value", e.target.value)}
                    disabled={isSubmitting}
                    fullWidth
                  />
                </div>
                <div className="flex items-center justify-center col-span-1 pt-5">
                  <button
                    type="button"
                    onClick={() => removeSocialRow(idx)}
                    disabled={isSubmitting}
                    className="flex items-center justify-center h-7 w-7 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                    aria-label="Remove"
                  >
                    <CloseOutlined style={{ fontSize: "11px" }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <TextField
          label="Notes"
          multiple
          rows={4}
          placeholder="Add any internal notes (up to 1000 characters)"
          disabled={isSubmitting}
          error={!!errors.notes}
          helperText={(errors as any).notes?.message}
          {...register("notes")}
          onChange={(e) => register("notes").onChange(e)}
          fullWidth
          showCounter
          maxLength={1000}
        />
      </div>
    </form>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAdd ? "Add Private Contact" : isEdit ? "Edit Private Contact" : "Contact Details"}
      size="xl"
      footer={
        isDetail ? (
          <div className="flex justify-end gap-3">
            <Button variant="primary" title="Close" onClick={onClose} className="px-6 py-2" />
          </div>
        ) : (
          <div className="flex justify-end gap-3 w-full">
            <Button
              variant="tertiary"
              title="Cancel"
              onClick={onClose}
              className="px-5 py-2"
              disabled={isSubmitting}
            />
            <Button
              variant="secondary"
              title={
                isSubmitting
                  ? (isAdd ? "Adding ..." : "Updating ...")
                  : (isAdd ? "Add" : "Update")
              }
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            />
          </div>
        )
      }
    >
      {isDetail ? renderDetail() : renderForm()}
    </Modal>
  );
}