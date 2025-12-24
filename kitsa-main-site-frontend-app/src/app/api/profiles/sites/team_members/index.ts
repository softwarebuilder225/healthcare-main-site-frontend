import * as Yup from "yup";

import apiClient from "@/app/api/client";

interface CreateSiteTeamMemberData {
  profile_id: string;
  first_name: string;
  last_name: string;
  role: string;
  middle_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile_phone?: string;
  department?: string;
  job_title?: string;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string;
  cv_filename?: string;
  cv_info?: string[];
  tags?: string[];
  notes?: string;
  external_references?: Record<string, any>;
}

interface UpdateSiteTeamMemberData {
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  mobile_phone?: string;
  department?: string;
  role?: string;
  job_title?: string;
  is_active?: boolean;
  credentials?: string[];
  qualifications?: Record<string, any>;
  social_profiles?: Record<string, any>;
  cv_url?: string;
  cv_filename?: string;
  cv_info?: string[];
  tags?: string[];
  notes?: string;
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
  middle_name: Yup.string().max(100).optional(),
  title: Yup.string().max(255).optional(),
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
  notes: Yup.string().optional(),
  external_references: Yup.object().optional(),
});

const UpdateSiteTeamMemberSchema = Yup.object().shape({
  first_name: Yup.string().min(1).max(100).optional(),
  last_name: Yup.string().min(1).max(100).optional(),
  middle_name: Yup.string().max(100).optional(),
  title: Yup.string().max(255).optional(),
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
  notes: Yup.string().optional(),
  external_references: Yup.object().optional(),
});

// Get Site Team Members
export const getSiteTeamMembers = async (data: { profile_id: string }) => {
  try {
    await GetSiteTeamMembersSchema.validate(data);

    const response = await apiClient.get(
      `/profile/sites/${data.profile_id}/detail/team_members`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail team members"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail team members"
      );
    }
  }
};

// Create Site Team Member
export const createSiteTeamMember = async (data: CreateSiteTeamMemberData) => {
  try {
    await CreateSiteTeamMemberSchema.validate(data);
    const { profile_id, ...payload } = data;
    const response = await apiClient.post(
      `/profile/sites/${profile_id}/team-members`,
      payload
    );

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to create site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating site team member"
      );
    }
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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site team member"
      );
    }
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

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete site team member"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting site team member"
      );
    }
  }
};
