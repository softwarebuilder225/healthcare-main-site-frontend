import React, { useEffect, useState } from "react";
import { CloseOutlined, PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Checkbox from "@/components/ui/Checkbox";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Spin from "@/components/ui/Spin";
import { UpdateSiteTeamMemberData } from "@/app/api/manage-sites";

// Email validation function
const validateEmail = (email: string): boolean => {
  if (!email.trim()) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validation schema
const editTeamMemberSchema = Yup.object({
  first_name: Yup.string()
    .trim()
    .min(1, "First name is required")
    .max(100, "First name must not exceed 100 characters")
    .optional(),
  last_name: Yup.string()
    .trim()
    .min(1, "Last name is required")
    .max(100, "Last name must not exceed 100 characters")
    .optional(),
  role: Yup.string()
    .trim()
    .min(1, "Role is required")
    .max(100, "Role must not exceed 100 characters")
    .optional(),
  middle_name: Yup.string()
    .trim()
    .max(100, "Middle name must not exceed 100 characters")
    .optional(),
  title: Yup.string()
    .trim()
    .max(255, "Title must not exceed 255 characters")
    .optional(),
  email: Yup.string()
    .test("email-format", "Must be a valid email address", function (value) {
      if (!value) return true; // Optional field
      return validateEmail(value);
    })
    .optional(),
  phone: Yup.string()
    .trim()
    .max(50, "Phone must not exceed 50 characters")
    .optional(),
  mobile_phone: Yup.string()
    .trim()
    .max(50, "Mobile phone must not exceed 50 characters")
    .optional(),
  department: Yup.string()
    .trim()
    .max(255, "Department must not exceed 255 characters")
    .optional(),
  job_title: Yup.string()
    .trim()
    .max(255, "Job title must not exceed 255 characters")
    .optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string()
    .trim()
    .max(1000, "Notes must not exceed 1000 characters")
    .optional(),
});

type EditTeamMemberFormValues = Yup.InferType<typeof editTeamMemberSchema>;

interface EditTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: any) => void;
  teamMember: any; // The team member data to edit
  loading: boolean;
}

export default function EditTeamMemberModal({
  isOpen,
  onClose,
  onSuccess,
  teamMember,
  loading,
}: EditTeamMemberModalProps) {
  // Dynamic form fields
  const [qualifications, setQualifications] = useState<string[]>([]);
  const [socialProfile, setSocialProfile] = useState<string>("");

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
    clearErrors,
  } = useForm<EditTeamMemberFormValues>({
    resolver: yupResolver(editTeamMemberSchema) as any,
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
      credentials: [],
      tags: [],
      notes: "",
    },
    mode: "onChange",
  });

  const formValues = watch();

  // Initialize form with team member data
  useEffect(() => {
    if (isOpen && teamMember) {
      // Parse qualifications from object to array format
      const qualificationsArray: string[] = [];
      if (
        teamMember.qualifications &&
        typeof teamMember.qualifications === "object"
      ) {
        // Check if qualifications.education exists and is an array
        if (
          teamMember.qualifications.education &&
          Array.isArray(teamMember.qualifications.education)
        ) {
          qualificationsArray.push(...teamMember.qualifications.education);
        }
      }

      // Parse social profile from object
      let socialProfileValue = "";
      if (
        teamMember.social_profiles &&
        typeof teamMember.social_profiles === "object"
      ) {
        socialProfileValue = teamMember.social_profiles.linkedin || "";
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
        is_active:
          teamMember.is_active !== undefined ? teamMember.is_active : true,
        credentials: teamMember.credentials || [],
        tags: teamMember.tags || [],
        notes: teamMember.notes || "",
      });

      setQualifications(qualificationsArray);
      setSocialProfile(socialProfileValue);
      clearErrors();
    }
  }, [isOpen, teamMember, reset, clearErrors]);

  const onSubmit = async (data: EditTeamMemberFormValues) => {
    try {
      // Convert qualifications to the expected format
      const qualificationsObj: Record<string, string[]> = {};
      if (qualifications.length > 0) {
        qualificationsObj.education = qualifications.filter(
          (q) => q.trim() !== ""
        );
      }

      // Convert social profile to the expected format
      const socialProfilesObj: Record<string, string> = {};
      if (socialProfile.trim()) {
        socialProfilesObj.linkedin = socialProfile.trim();
      }

      const formData: UpdateSiteTeamMemberData = {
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
        credentials: data.credentials
          ? (data.credentials.filter((v: any) => v !== undefined) as string[])
          : undefined,
        qualifications:
          Object.keys(qualificationsObj).length > 0
            ? qualificationsObj
            : undefined,
        social_profiles:
          Object.keys(socialProfilesObj).length > 0
            ? socialProfilesObj
            : undefined,
        tags: data.tags
          ? (data.tags.filter((v: any) => v !== undefined) as string[])
          : undefined,
        notes: data.notes?.trim() || undefined,
      };

      onSuccess(formData);
    } catch (error: any) {
      console.log(
        error?.message ||
          "Failed to prepare team member data. Please try again."
      );
    }
  };

  const handleClose = () => {
    reset();
    setQualifications([]);
    setSocialProfile("");
    clearErrors();
    onClose();
  };

  if (!isOpen || !teamMember) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Team Member</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextField
                label="First Name"
                fullWidth
                placeholder="Enter First Name"
                disabled={loading}
                error={!!errors.first_name}
                helperText={errors.first_name?.message}
                {...register("first_name")}
                onChange={(e) => {
                  register("first_name").onChange(e);
                }}
              />

              <TextField
                label="Last Name"
                fullWidth
                placeholder="Enter Last Name"
                disabled={loading}
                error={!!errors.last_name}
                helperText={errors.last_name?.message}
                {...register("last_name")}
                onChange={(e) => {
                  register("last_name").onChange(e);
                }}
              />

              <TextField
                label="Middle Name"
                fullWidth
                placeholder="Enter Middle Name"
                disabled={loading}
                error={!!errors.middle_name}
                helperText={errors.middle_name?.message}
                {...register("middle_name")}
                onChange={(e) => {
                  register("middle_name").onChange(e);
                }}
              />

              <TextField
                label="Title"
                fullWidth
                placeholder="Enter Title"
                disabled={loading}
                error={!!errors.title}
                helperText={errors.title?.message}
                {...register("title")}
                onChange={(e) => {
                  register("title").onChange(e);
                }}
              />

              <TextField
                label="Email"
                type="email"
                fullWidth
                placeholder="Enter Email Address"
                disabled={loading}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
                onChange={(e) => {
                  register("email").onChange(e);
                }}
              />

              <TextField
                label="Phone"
                fullWidth
                placeholder="Enter Phone Number"
                disabled={loading}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                {...register("phone")}
                onChange={(e) => {
                  register("phone").onChange(e);
                }}
              />

              <TextField
                label="Mobile Phone"
                fullWidth
                placeholder="Enter Mobile Phone Number"
                disabled={loading}
                error={!!errors.mobile_phone}
                helperText={errors.mobile_phone?.message}
                {...register("mobile_phone")}
                onChange={(e) => {
                  register("mobile_phone").onChange(e);
                }}
              />

              <TextField
                label="Department"
                fullWidth
                placeholder="Enter Department"
                disabled={loading}
                error={!!errors.department}
                helperText={errors.department?.message}
                {...register("department")}
                onChange={(e) => {
                  register("department").onChange(e);
                }}
              />

              <TextField
                label="Role"
                fullWidth
                placeholder="Enter Role"
                disabled={loading}
                error={!!errors.role}
                helperText={errors.role?.message}
                {...register("role")}
                onChange={(e) => {
                  register("role").onChange(e);
                }}
              />

              <TextField
                label="Job Title"
                fullWidth
                placeholder="Enter Job Title"
                disabled={loading}
                error={!!errors.job_title}
                helperText={errors.job_title?.message}
                {...register("job_title")}
                onChange={(e) => {
                  register("job_title").onChange(e);
                }}
              />

              <div className="flex items-center">
                <Checkbox
                  label="Active"
                  {...register("is_active")}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Credentials */}
            <CreatableAutocomplete
              label="Credentials (MD, PhD, RN, etc.)"
              isMulti
              options={[
                { value: "MD", label: "MD" },
                { value: "PhD", label: "PhD" },
                { value: "RN", label: "RN" },
                { value: "MSN", label: "MSN" },
                { value: "BSN", label: "BSN" },
                { value: "PA", label: "PA" },
                { value: "NP", label: "NP" },
              ]}
              value={
                formValues.credentials?.map((cred) => ({
                  value: cred,
                  label: cred,
                })) || []
              }
              onChange={(selected: any) => {
                const values = selected
                  ? selected
                      .map((item: any) => item.value)
                      .filter((v: any) => v !== undefined)
                  : [];
                setValue("credentials", values);
              }}
              placeholder="Add Credentials"
              fullWidth
            />

            {/* Tags */}
            <CreatableAutocomplete
              label="Tags (skills, expertise, etc.)"
              isMulti
              options={[
                { value: "oncology", label: "oncology" },
                { value: "cardiology", label: "cardiology" },
                { value: "clinical trials", label: "clinical trials" },
                { value: "research", label: "research" },
                { value: "patient care", label: "patient care" },
              ]}
              value={
                formValues.tags?.map((tag) => ({ value: tag, label: tag })) ||
                []
              }
              onChange={(selected: any) => {
                const values = selected
                  ? selected
                      .map((item: any) => item.value)
                      .filter((v: any) => v !== undefined)
                  : [];
                setValue("tags", values);
              }}
              placeholder="Add Tags"
              fullWidth
            />

            {/* Qualifications */}
            <CreatableAutocomplete
              label="Educational Qualifications"
              isMulti
              options={[]}
              value={qualifications.map((qual) => ({
                value: qual,
                label: qual,
              }))}
              onChange={(selected: any) => {
                const values = selected
                  ? selected
                      .map((item: any) => item.value)
                      .filter((v: any) => v !== undefined)
                  : [];
                setQualifications(values);
              }}
              placeholder="Enter Educational Qualifications"
              fullWidth
            />

            {/* Social Profile */}
            <TextField
              label="LinkedIn Profile"
              fullWidth
              placeholder="Enter LinkedIn Profile URL"
              value={socialProfile}
              onChange={(e) => setSocialProfile(e.target.value)}
              disabled={loading}
            />

            {/* Notes */}
            <TextField
              label="Notes"
              multiple
              rows={4}
              placeholder="Enter any additional notes"
              disabled={loading}
              error={!!errors.notes}
              helperText={errors.notes?.message}
              {...register("notes")}
              onChange={(e) => {
                register("notes").onChange(e);
              }}
              fullWidth
              showCounter
              maxLength={1000}
            />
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
            title="Update Team Member"
            variant="secondary"
            size="large"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}
