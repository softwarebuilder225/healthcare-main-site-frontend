import * as Yup from "yup";

import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

interface MemberInputData {
  first_name: string;
  last_name: string;
  role: string;
  middle_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  job_title?: string | null;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string | null;
  cv_filename?: string | null;
  cv_info?: string[];
  tags?: string[];
  notes?: string | null;
  external_references?: Record<string, any>;
}

interface CreateSiteTeamMemberData {
  profile_id: string;
  // Single mode — required when members is not provided
  first_name?: string;
  last_name?: string;
  role?: string;
  middle_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  job_title?: string | null;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string | null;
  cv_filename?: string | null;
  cv_info?: string[];
  tags?: string[];
  notes?: string | null;
  external_references?: Record<string, any>;
  // Bulk mode
  members?: MemberInputData[];
}

interface UpdateSiteTeamMemberData {
  first_name?: string;
  last_name?: string;
  middle_name?: string | null;
  title?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile_phone?: string | null;
  department?: string | null;
  role?: string | null;
  job_title?: string | null;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string | null;
  cv_filename?: string | null;
  cv_info?: string[];
  tags?: string[];
  notes?: string | null;
  external_references?: Record<string, any>;
}

const GetSiteTeamMembersSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const CreateSiteTeamMemberSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  first_name: Yup.string().min(1).max(100).required("first_name is required"),
  last_name: Yup.string().min(1).max(100).required("last_name is required"),
  role: Yup.string().min(1).max(100).required("role is required"),
  middle_name: Yup.string().max(100).optional().nullable(),
  title: Yup.string().max(255).optional(),
  email: Yup.string().email("Must be a valid email").optional(),
  phone: Yup.string().max(50).optional(),
  mobile_phone: Yup.string().max(50).optional(),
  department: Yup.string().max(255).optional(),
  job_title: Yup.string().max(255).optional(),
  is_active: Yup.boolean().optional().default(true),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  cv_url: Yup.string().max(512).optional(),
  cv_filename: Yup.string().max(255).optional(),
  cv_info: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional().nullable(),
  external_references: Yup.object().optional(),
});

const UpdateSiteTeamMemberSchema = Yup.object().shape({
  first_name: Yup.string().min(1).max(100).optional(),
  last_name: Yup.string().min(1).max(100).optional(),
  middle_name: Yup.string().max(100).optional().nullable(),
  title: Yup.string().max(255).optional().nullable(),
  email: Yup.string().email("Must be a valid email").optional(),
  phone: Yup.string().max(50).optional(),
  mobile_phone: Yup.string().max(50).optional(),
  department: Yup.string().max(255).optional(),
  role: Yup.string().min(1).max(100).optional(),
  job_title: Yup.string().max(255).optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  cv_url: Yup.string().max(512).optional(),
  cv_filename: Yup.string().max(255).optional(),
  cv_info: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional().nullable(),
  external_references: Yup.object().optional(),
});

const MemberInputSchema = Yup.object().shape({
  first_name: Yup.string().min(1).max(100).required("first_name is required"),
  last_name: Yup.string().min(1).max(100).required("last_name is required"),
  role: Yup.string().min(1).max(100).required("role is required"),
  middle_name: Yup.string().max(100).optional().nullable(),
  title: Yup.string().max(255).optional().nullable(),
  email: Yup.string().email("Must be a valid email").optional(),
  phone: Yup.string().max(50).optional(),
  mobile_phone: Yup.string().max(50).optional(),
  department: Yup.string().max(255).optional(),
  job_title: Yup.string().max(255).optional(),
  is_active: Yup.boolean().optional(),
  credentials: Yup.array().of(Yup.string()).optional(),
  qualifications: Yup.object().optional(),
  social_profiles: Yup.object().optional(),
  cv_url: Yup.string().max(512).optional(),
  cv_filename: Yup.string().max(255).optional(),
  cv_info: Yup.array().of(Yup.string()).optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional().nullable(),
  external_references: Yup.object().optional(),
});

const CreateSiteTeamMemberBulkSchema = Yup.object().shape({
  profile_id: Yup.string().required("profile_id is required"),
  members: Yup.array().of(MemberInputSchema).min(1).required("members is required"),
});

// Get Site Team Members
export const getSiteTeamMembers = async (data: { profile_id: string }) => {
  try {
    await GetSiteTeamMembersSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/team_members`
    );
    return handleApiResponse(response, {
      skipDataStatusCheck: true,
      defaultErrorMessage: "Failed to fetch site detail team members",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching site detail team members"
    );
  }
};

// Create Site Team Member
export const createSiteTeamMember = async (data: CreateSiteTeamMemberData) => {
  try {
    const { profile_id, members, ...singlePayload } = data;
    let response;
    if (members && members.length > 0) {
      await CreateSiteTeamMemberBulkSchema.validate({ profile_id, members });
      response = await apiClient.post(
        `/profile/sites/${profile_id}/team-members`,
        { members }
      );
    } else {
      await CreateSiteTeamMemberSchema.validate(data);
      response = await apiClient.post(
        `/profile/sites/${profile_id}/team-members`,
        singlePayload
      );
    }
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to create site team member",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while creating site team member"
    );
  }
};

// Update Site Team Member
export const updateSiteTeamMember = async (
  profile_id: string,
  memberId: number,
  data: UpdateSiteTeamMemberData
) => {
  try {
    await UpdateSiteTeamMemberSchema.validate(data);
    const response = await apiClient.put(
      `/profile/sites/${profile_id}/team-members/${memberId}`,
      data
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to update site team member",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating site team member"
    );
  }
};

// Delete Site Team Member
export const deleteSiteTeamMember = async (
  profile_id: string,
  memberId: number
) => {
  try {
    const response = await apiClient.delete(
      `/profile/sites/${profile_id}/team-members/${memberId}`
    );
    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to delete site team member",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting site team member"
    );
  }
};
