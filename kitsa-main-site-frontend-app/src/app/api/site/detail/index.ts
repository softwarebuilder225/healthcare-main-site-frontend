import * as Yup from "yup";
import apiClient from "../../client";
import { GetSiteSimplifiedDetailsData } from "@/types/sites/details";

// ==============================
// My Site Team Member Management
// ==============================

const AddMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  role: Yup.string().required("Role is required"),
});

const EditMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  team_member_id: Yup.number().required("Team Member ID is required"),
});

const UpdateMySiteTeamMemberSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  team_member_id: Yup.number().required("Team Member ID is required"),
  is_active: Yup.boolean().optional(),
  tags: Yup.array(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const ListMySiteTeamMembersSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
  page: Yup.number().min(0).optional(),
  page_size: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.mixed<"asc" | "desc">().oneOf(["asc", "desc"]).optional(),
  role: Yup.array(Yup.string()).optional(),
  department: Yup.array(Yup.string()).optional(),
  is_active: Yup.boolean().optional(),
  tags: Yup.array(Yup.string()).optional(),
  search_name: Yup.string().optional(),
  search_email: Yup.string().optional(),
  credentials: Yup.array(Yup.string()).optional(),
});

type JSONValue = Record<string, any> | string[] | null | undefined;

export interface AddMySiteTeamMemberRequest {
  site_id: number;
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
  is_active?: boolean | null;
  credentials?: string[] | null;
  qualifications?: Record<string, any> | null;
  social_profiles?: Record<string, any> | null;
  cv_info?: string[] | null;
  tags?: string[] | null;
  notes?: string | null;
  external_references?: Record<string, any> | null;
  cv_file?: File | null;
}

export interface EditMySiteTeamMemberRequest
  extends Partial<Omit<AddMySiteTeamMemberRequest, "site_id" | "first_name" | "last_name" | "role">> {
  // all fields optional; use delete_cv to remove CV
  delete_cv?: boolean | null;
}

export interface UpdateMySiteTeamMemberRequest {
  is_active?: boolean;
  tags?: string[];
  notes?: string;
}

export interface ListMySiteTeamMembersQuery {
  site_id: number;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  role?: string[];
  department?: string[];
  is_active?: boolean;
  tags?: string[];
  search_name?: string;
  search_email?: string;
  credentials?: string[];
}

// GET Site Detail Info - Retrieve site details without trials
const GetSiteDetailInfoSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Detail Trials - Retrieve site trials with pagination and sorting
const GetSiteDetailTrialsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  nct_id: Yup.string().optional(),
  show_visible: Yup.boolean().optional(),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  sort_by: Yup.string().optional(),
  sort_dir: Yup.string().optional(),
});

const GetSiteSimplifiedDetailsSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

const GetSiteProfileIdSchema = Yup.object().shape({
  site_id: Yup.number().required("Site ID is required"),
});

// GET Site Detail Q&A - Retrieve site Q&A data organized by groups
const GetSiteDetailQASchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// GET Site Detail Team Members - Retrieve site team members
const GetSiteDetailTeamMembersSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Upload schema
const SitePhotoUploadSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photos: Yup.object().required("Photos are required"),
});

// Site Photos List schema
const SitePhotosListSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

// Site Photo Delete schema
const SitePhotoDeleteSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
  photo_id: Yup.number().required("Photo ID is required"),
});

// Site Photos Delete All schema
const SitePhotosDeleteAllSchema = Yup.object().shape({
  profile_id: Yup.string().required("Profile ID is required"),
});

export const getSiteDetailInfo = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailInfoSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/detail/info", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail info"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail info"
      );
    }
  }
};

export const getSiteDetailTrials = async (data: any) => {
  try {
    await GetSiteDetailTrialsSchema.validate(data);

    const { ...queryParams } = data;

    const response = await apiClient.get("/site/detail/trials", {
      params: {
        ...queryParams,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail trials"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail trials"
      );
    }
  }
};

export const getSiteSimplifiedDetails = async (
  data: GetSiteSimplifiedDetailsData
): Promise<any> => {
  try {
    await GetSiteSimplifiedDetailsSchema.validate(data);

    // Build query parameters exactly as the backend expects them
    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/simplified_detail", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site simplified details"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site simplified details"
      );
    }
  }
};

export const getSiteDetailQA = async (data: { profile_id: string }) => {
  try {
    await GetSiteDetailQASchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/detail/qa", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site detail Q&A"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site detail Q&A"
      );
    }
  }
};

export const getSiteDetailTeamMembers = async (data: {
  profile_id: string;
}) => {
  try {
    await GetSiteDetailTeamMembersSchema.validate(data);

    const response = await apiClient.get(
      `/site/detail/team_members/${data.profile_id}`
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

export const getSiteProfileId = async (site_id: number): Promise<any> => {
  try {
    await GetSiteProfileIdSchema.validate({ site_id });

    const params: Record<string, number> = { site_id };

    const response = await apiClient.get("/site/profile_id", { params });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to fetch site profile ID"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site profile ID"
      );
    }
  }
};

// Upload Site Photos
export const uploadSitePhotos = async (data: {
  profile_id: string;
  photos: FormData;
}) => {
  try {
    // Validate profile_id
    if (!data.profile_id) {
      throw new Error("Profile ID is required");
    }

    const response = await apiClient.post("/site/photos/upload", data.photos, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const responseData = response.data;

    if (response.status !== 200 || responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to upload site photos");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while uploading site photos"
      );
    }
  }
};

// List Site Photos
export const listSitePhotos = async (data: { profile_id: string }) => {
  try {
    await SitePhotosListSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.get("/site/photos", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to fetch site photos");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site photos"
      );
    }
  }
};

// Delete Site Photo
export const deleteSitePhoto = async (data: {
  profile_id: string;
  photo_id: number;
}) => {
  try {
    await SitePhotoDeleteSchema.validate(data);

    const params: Record<string, string | number> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.delete(`/site/photos/${data.photo_id}`, {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.message || "Failed to delete site photo");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting site photo");
    }
  }
};

// Delete All Site Photos
export const deleteAllSitePhotos = async (data: { profile_id: string }) => {
  try {
    await SitePhotosDeleteAllSchema.validate(data);

    const params: Record<string, string> = {
      profile_id: data.profile_id,
    };

    const response = await apiClient.delete("/site/photos", {
      params,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.message || "Failed to delete all site photos"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting all site photos"
      );
    }
  }
};

const toJSONStringIfNeeded = (value: JSONValue): string | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") return value;
  // arrays/objects
  try {
    return JSON.stringify(value);
  } catch {
    return undefined;
  }
};

const appendIfDefined = (fd: FormData, key: string, value: any) => {
  if (value === undefined || value === null) return;
  if (value instanceof Blob) {
    fd.append(key, value);
    return;
  }
  fd.append(key, String(value));
};

const buildAddOrEditFormData = (payload: AddMySiteTeamMemberRequest | EditMySiteTeamMemberRequest, includeSiteId?: number) => {
  const fd = new FormData();

  // Basic scalar fields
  if (typeof (payload as any).site_id === "number") {
    appendIfDefined(fd, "site_id", (payload as any).site_id);
  } else if (typeof includeSiteId === "number") {
    appendIfDefined(fd, "site_id", includeSiteId);
  }

  appendIfDefined(fd, "first_name", (payload as any).first_name);
  appendIfDefined(fd, "last_name", (payload as any).last_name);
  appendIfDefined(fd, "role", (payload as any).role);

  appendIfDefined(fd, "middle_name", payload.middle_name);
  appendIfDefined(fd, "title", payload.title);
  appendIfDefined(fd, "email", payload.email);
  appendIfDefined(fd, "phone", payload.phone);
  appendIfDefined(fd, "mobile_phone", payload.mobile_phone);
  appendIfDefined(fd, "department", (payload as any).department);
  appendIfDefined(fd, "job_title", (payload as any).job_title);

  if ((payload as any).is_active !== undefined && (payload as any).is_active !== null) {
    appendIfDefined(fd, "is_active", (payload as any).is_active ? "true" : "false");
  }

  // JSON-encoded fields
  const jsonPairs: Array<[string, JSONValue]> = [
    ["credentials", (payload as any).credentials],
    ["qualifications", (payload as any).qualifications],
    ["social_profiles", (payload as any).social_profiles],
    ["cv_info", (payload as any).cv_info],
    ["tags", (payload as any).tags],
    ["external_references", (payload as any).external_references],
  ];

  for (const [key, val] of jsonPairs) {
    const str = toJSONStringIfNeeded(val as any);
    if (str !== undefined) appendIfDefined(fd, key, str);
  }

  appendIfDefined(fd, "notes", (payload as any).notes);

  // CV file and flags
  if ((payload as any).cv_file instanceof File) {
    fd.append("cv_file", (payload as any).cv_file);
  }
  if ((payload as any).delete_cv !== undefined && (payload as any).delete_cv !== null) {
    appendIfDefined(fd, "delete_cv", (payload as any).delete_cv ? "true" : "false");
  }

  return fd;
};

// Add a team member (POST /my-site-team-member/add)
export const addMySiteTeamMember = async (payload: AddMySiteTeamMemberRequest) => {
  await AddMySiteTeamMemberSchema.validate(payload);
  const formData = buildAddOrEditFormData(payload);

  const response = await apiClient.post("/my-site-team-member/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to add site team member");
};

// List team members (GET /my-site-team-member/list/{site_id})
export const listMySiteTeamMembers = async (query: ListMySiteTeamMembersQuery) => {
  await ListMySiteTeamMembersSchema.validate(query);

  const {
    site_id,
    page,
    page_size,
    sort_by,
    sort_dir,
    role,
    department,
    is_active,
    tags,
    search_name,
    search_email,
    credentials,
  } = query;

  // Note: backend expects tags[] as the param name, others can repeat keys without brackets
  const params: Record<string, any> = {
    page,
    page_size,
    sort_by,
    sort_dir,
    is_active,
    search_name,
    search_email,
  };

  if (role && role.length) params.role = role;
  if (department && department.length) params.department = department;
  if (credentials && credentials.length) params.credentials = credentials;
  if (tags && tags.length) params["tags[]"] = tags;

  const response = await apiClient.get(`/my-site-team-member/list/${site_id}`, { params });

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to list site team members");
};

// Get team member detail (GET /my-site-team-member/detail/{site_id}/{team_member_id})
export const getMySiteTeamMemberDetail = async (site_id: number, team_member_id: number) => {
  const response = await apiClient.get(`/my-site-team-member/detail/${site_id}/${team_member_id}`);

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to get team member detail");
};

// Update team member (partial JSON) (PATCH /my-site-team-member/update/{site_id}/{team_member_id})
export const updateMySiteTeamMember = async (
  site_id: number,
  team_member_id: number,
  payload: UpdateMySiteTeamMemberRequest
) => {
  await UpdateMySiteTeamMemberSchema.validate({ site_id, team_member_id, ...payload });

  const response = await apiClient.patch(
    `/my-site-team-member/update/${site_id}/${team_member_id}`,
    payload
  );

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to update team member");
};

// Edit team member (multipart) (PUT /my-site-team-member/edit/{site_id}/{team_member_id})
export const editMySiteTeamMember = async (
  site_id: number,
  team_member_id: number,
  payload: EditMySiteTeamMemberRequest
) => {
  await EditMySiteTeamMemberSchema.validate({ site_id, team_member_id });

  const formData = buildAddOrEditFormData(payload, site_id);

  const response = await apiClient.put(
    `/my-site-team-member/edit/${site_id}/${team_member_id}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to edit team member");
};

// Delete multiple team members (DELETE /my-site-team-member/delete/{site_id})
export const deleteMySiteTeamMembers = async (site_id: number, team_member_ids: number[]) => {
  if (!Array.isArray(team_member_ids) || team_member_ids.length === 0) {
    throw new Error("team_member_ids must be a non-empty array");
  }

  const response = await apiClient.delete(`/my-site-team-member/delete/${site_id}`, {
    data: { team_member_ids },
  });

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to delete team members");
};

// Delete single team member (DELETE /site-team-member/delete/{site_id}/{team_member_id})
export const deleteSingleSiteTeamMember = async (site_id: number, team_member_id: number) => {
  const response = await apiClient.delete(
    `/site-team-member/delete/${site_id}/${team_member_id}`
  );

  if (response.status === 200 && response.data?.status !== "error") {
    return response.data;
  }
  throw new Error(response.data?.message || "Failed to delete team member");
};

