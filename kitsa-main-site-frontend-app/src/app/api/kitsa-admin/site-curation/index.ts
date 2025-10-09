import * as Yup from "yup";
import apiClient from "@/app/api/client";

// Schema definitions
const siteCurationDashboardSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
  action_type: Yup.array().of(Yup.string()).optional(),

  tags: Yup.array().of(Yup.string()).optional(),
  tags_not_flag: Yup.boolean().optional(),
  site_tags: Yup.array().of(Yup.string()).optional(),
  team_member_user_ids: Yup.array().of(Yup.number()).optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  site_name: Yup.string().optional(),
  state: Yup.array().of(Yup.string()).optional(),
  city: Yup.array().of(Yup.string()).optional(),
  zip: Yup.array().of(Yup.string()).optional(),
  country: Yup.array().of(Yup.string()).optional(),
  org_id: Yup.number().optional(),
  site_id: Yup.number().optional(),
  kitsa_id: Yup.string().optional(),
  profile_id: Yup.string().optional(),
  is_verified: Yup.boolean().optional(),
  is_ehr_connected: Yup.boolean().optional(),
  is_parent: Yup.boolean().optional(),
  last_updated_datetime_start: Yup.string().optional(),
  last_updated_datetime_end: Yup.string().optional(),
  download_results: Yup.boolean().optional(),
});

const getPendingCurationItemsSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),

  kitsa_id: Yup.string().optional(),
  profile_id: Yup.string().optional(),

  delete: Yup.boolean().optional(),
  rename: Yup.boolean().optional(),
  location: Yup.boolean().optional(),
  coordinates: Yup.boolean().optional(),
  merge: Yup.boolean().optional(),
});

// Reject pending requests schema
const rejectPendingRequestsSchema = Yup.object().shape({
  rejections: Yup.array()
    .of(
      Yup.object().shape({
        kitsa_id: Yup.string().required(),
        operation_type: Yup.string().required(),
      })
    )
    .required()
    .min(1),
  rejection_reason: Yup.string().optional(),
});

// Get site curation history schema
const getSiteCurationHistorySchema = Yup.object().shape({
  kitsaId: Yup.string().required(),
});

// Deletion schemas
const submitDeleteSitesSchema = Yup.object().shape({
  site_ids: Yup.array().of(Yup.number()).required(),
  reason: Yup.string().required(),
});

const approveDeleteSitesSchema = Yup.object().shape({
  kitsa_ids: Yup.array().of(Yup.string()).required(),
});

const immediateDeleteSitesSchema = Yup.object().shape({
  site_ids: Yup.array().of(Yup.number()).required(),
  reason: Yup.string().required(),
});

// Rename schemas
const submitRenameSitesSchema = Yup.object().shape({
  site_renames: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        new_name: Yup.string().required(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

const approveRenameSitesSchema = Yup.object().shape({
  kitsa_ids: Yup.array().of(Yup.string()).required(),
});

const immediateRenameSitesSchema = Yup.object().shape({
  site_renames: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        new_name: Yup.string().required(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

// Location schemas
const submitLocationSitesSchema = Yup.object().shape({
  site_locations: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        address: Yup.string().optional(),
        address2: Yup.string().optional(),
        city: Yup.string().optional(),
        state: Yup.string().optional(),
        zip: Yup.string().optional(),
        country: Yup.string().optional(),
        latitude: Yup.number().optional(),
        longitude: Yup.number().optional(),
        coordinate_source: Yup.string().optional(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

const approveLocationSitesSchema = Yup.object().shape({
  kitsa_ids: Yup.array().of(Yup.string()).required(),
});

const immediateLocationSitesSchema = Yup.object().shape({
  site_locations: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        address: Yup.string().optional(),
        address2: Yup.string().optional(),
        city: Yup.string().optional(),
        state: Yup.string().optional(),
        zip: Yup.string().optional(),
        country: Yup.string().optional(),
        latitude: Yup.number().optional(),
        longitude: Yup.number().optional(),
        coordinate_source: Yup.string().optional(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

// Coordinates schemas
const submitCoordinatesSitesSchema = Yup.object().shape({
  site_coordinates: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        latitude: Yup.number().required(),
        longitude: Yup.number().required(),
        coordinate_source: Yup.string().optional(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

const approveCoordinatesSitesSchema = Yup.object().shape({
  kitsa_ids: Yup.array().of(Yup.string()).required(),
});

const immediateCoordinatesSitesSchema = Yup.object().shape({
  site_coordinates: Yup.array()
    .of(
      Yup.object().shape({
        site_id: Yup.number().required(),
        latitude: Yup.number().required(),
        longitude: Yup.number().required(),
        coordinate_source: Yup.string().optional(),
      })
    )
    .required(),
  reason: Yup.string().required(),
});

// Merge schemas
const submitMergeSitesSchema = Yup.object().shape({
  parent_site_id: Yup.number().required(),
  child_site_ids: Yup.array().of(Yup.number()).required(),
  reason: Yup.string().required(),
});

const approveMergeSitesSchema = Yup.object().shape({
  child_kitsa_ids: Yup.array().of(Yup.string()).required(),
});

const immediateMergeSitesSchema = Yup.object().shape({
  parent_site_id: Yup.number().required(),
  child_site_ids: Yup.array().of(Yup.number()).required(),
  reason: Yup.string().required(),
});

// Update schemas
const updateSiteTagsNotesSchema = Yup.object().shape({
  kitsa_id: Yup.string().required(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
});

const updateSiteBadgesSchema = Yup.object().shape({
  site_id: Yup.number().required(),
  is_verified: Yup.boolean().optional(),
  is_ehr_connected: Yup.boolean().optional(),
});

const updateOrgSiteAssociationSchema = Yup.object().shape({
  site_id: Yup.number().required(),
  org_ids: Yup.array().of(Yup.number()).required(),
});

const bulkAddOrgToSitesSchema = Yup.object().shape({
  site_ids: Yup.array()
    .of(Yup.number())
    .required()
    .min(1, "At least one site ID is required"),
  org_id: Yup.number().required(),
});

const bulkAddTagsSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  tags: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one tag is required"),
});

const bulkAddTeamMembersSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  user_ids: Yup.array()
    .of(Yup.number())
    .required()
    .min(1, "At least one user ID is required"),
  role: Yup.string()
    .oneOf(["KITSA_SITE_OWNER", "CURATION_TEAM_MEMBER"], "Invalid role")
    .required("Role is required"),
});

const bulkRemoveOrgFromSitesSchema = Yup.object().shape({
  site_ids: Yup.array()
    .of(Yup.number())
    .required()
    .min(1, "At least one site ID is required"),
  org_id: Yup.number().required("Organization ID is required"),
});

const bulkRemoveTagsSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  tags: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one tag is required"),
});

const bulkAddSiteTagsSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  site_tags: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one site tag is required"),
});

const bulkRemoveSiteTagsSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  site_tags: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one site tag is required"),
});

const bulkRemoveTeamMembersSchema = Yup.object().shape({
  kitsa_ids: Yup.array()
    .of(Yup.string())
    .required()
    .min(1, "At least one Kitsa ID is required"),
  user_ids: Yup.array()
    .of(Yup.number())
    .required()
    .min(1, "At least one user ID is required"),
  role: Yup.string()
    .oneOf(["KITSA_SITE_OWNER", "CURATION_TEAM_MEMBER"], "Invalid role")
    .required("Role is required"),
});

const updateSiteTagsSchema = Yup.object().shape({
  kitsa_id: Yup.string().required("Kitsa ID is required"),
  site_tags: Yup.array().of(Yup.string()).required("Site tags are required"),
});

const updateTeamMembersSchema = Yup.object().shape({
  kitsa_id: Yup.string().required("Kitsa ID is required"),
  role: Yup.string()
    .oneOf(["KITSA_SITE_OWNER", "CURATION_TEAM_MEMBER"], "Invalid role")
    .required("Role is required"),
  user_ids: Yup.array().of(Yup.number()).required("User IDs are required"),
});

// Main dashboard function
export const siteCurationDashboard = async (data: any) => {
  try {
    await siteCurationDashboardSchema.validate(data);
    const { ...queryParams } = data;
    const response = await apiClient.get(`/curation/list`, {
      params: {
        ...queryParams,
      },
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site curations"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site curations"
      );
    }
  }
};

// Download Excel function
export const downloadSiteCurationExcel = async (data: any) => {
  try {
    await siteCurationDashboardSchema.validate(data);
    const { ...queryParams } = data;

    // Build query string for the dedicated download route with proper array formatting
    const queryString = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          // Use array notation for arrays (e.g., action_type[]=CREATED&action_type[]=UPDATED)
          value.forEach((item) => queryString.append(`${key}[]`, String(item)));
        } else {
          queryString.append(key, String(value));
        }
      }
    });

    const url = `/api/download/site-curation?${queryString.toString()}`;

    // Use fetch for binary data
    const response = await fetch(url, {
      method: "GET",
      credentials: "include", // Include cookies
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the binary data
    const blob = await response.blob();

    // Create a blob URL and trigger download
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;

    // Extract filename from Content-Disposition header or use default
    const contentDisposition = response.headers.get("content-disposition");
    let filename = "site_curation_data.xlsx";

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }

    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);

    return { success: true, message: "Download started successfully" };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while downloading site curations"
      );
    }
  }
};

// Get pending curation items
export const getPendingCurationItems = async (data: any) => {
  try {
    await getPendingCurationItemsSchema.validate(data);
    const response = await apiClient.get(`/curation/list_pending`, {
      params: data,
    });

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch pending curation items"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching pending curation items"
      );
    }
  }
};

// Get curation history for a specific site
export const getSiteCurationHistory = async (kitsaId: string) => {
  try {
    await getSiteCurationHistorySchema.validate({ kitsaId });

    const response = await apiClient.get(`/curation/history/${kitsaId}`);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch site curation history"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching site curation history"
      );
    }
  }
};

// Reject pending curation requests
export const rejectPendingRequests = async (data: {
  rejections: Array<{
    kitsa_id: string;
    operation_type: string;
  }>;
  rejection_reason?: string;
}) => {
  try {
    await rejectPendingRequestsSchema.validate(data);

    const response = await apiClient.post(`/curation/reject_pending`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to reject pending requests"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while rejecting pending requests"
      );
    }
  }
};

// =========================
// UPDATE ROUTES
// =========================

export const updateSiteTagsNotes = async (data: any) => {
  try {
    await updateSiteTagsNotesSchema.validate(data);
    const response = await apiClient.post(`/curation/update/tags_notes`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site tags and notes"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site tags and notes"
      );
    }
  }
};

export const updateSiteBadges = async (data: any) => {
  try {
    await updateSiteBadgesSchema.validate(data);
    const response = await apiClient.post(`/curation/update/badges`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to update site badges");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site badges"
      );
    }
  }
};

export const updateOrgSiteAssociation = async (data: any) => {
  try {
    await updateOrgSiteAssociationSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/org_association`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message ||
          "Failed to update organization-site association"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating organization-site association"
      );
    }
  }
};

export const bulkAddOrgToSites = async (data: any) => {
  try {
    await bulkAddOrgToSitesSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_add_org_to_sites`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk add organization to sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk adding organization to sites"
      );
    }
  }
};

export const bulkAddTags = async (data: {
  kitsa_ids: string[];
  tags: string[];
}) => {
  try {
    await bulkAddTagsSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_add_tags`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk add tags to sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk adding tags to sites"
      );
    }
  }
};

export const bulkAddTeamMembers = async (data: {
  kitsa_ids: string[];
  user_ids: number[];
  role: "KITSA_SITE_OWNER" | "CURATION_TEAM_MEMBER";
}) => {
  try {
    await bulkAddTeamMembersSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_add_team_members`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk add team members to sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk adding team members to sites"
      );
    }
  }
};

export const bulkRemoveOrgFromSites = async (data: {
  site_ids: number[];
  org_id: number;
}) => {
  try {
    await bulkRemoveOrgFromSitesSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_remove_org_from_sites`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk remove organization from sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk removing organization from sites"
      );
    }
  }
};

export const bulkRemoveTags = async (data: {
  kitsa_ids: string[];
  tags: string[];
}) => {
  try {
    await bulkRemoveTagsSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_remove_tags`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk remove tags from sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk removing tags from sites"
      );
    }
  }
};

export const bulkAddSiteTags = async (data: {
  kitsa_ids: string[];
  site_tags: string[];
}) => {
  try {
    await bulkAddSiteTagsSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_add_site_tags`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk add site tags to sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk adding site tags to sites"
      );
    }
  }
};

export const bulkRemoveSiteTags = async (data: {
  kitsa_ids: string[];
  site_tags: string[];
}) => {
  try {
    await bulkRemoveSiteTagsSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_remove_site_tags`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk remove site tags from sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk removing site tags from sites"
      );
    }
  }
};

export const bulkRemoveTeamMembers = async (data: {
  kitsa_ids: string[];
  user_ids: number[];
  role: "KITSA_SITE_OWNER" | "CURATION_TEAM_MEMBER";
}) => {
  try {
    await bulkRemoveTeamMembersSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/bulk_remove_team_members`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to bulk remove team members from sites"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while bulk removing team members from sites"
      );
    }
  }
};

export const updateSiteTags = async (data: {
  kitsa_id: string;
  site_tags: string[];
}) => {
  try {
    await updateSiteTagsSchema.validate(data);
    const response = await apiClient.post(`/curation/update/site_tags`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to update site tags");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while updating site tags");
    }
  }
};

export const updateTeamMembers = async (data: {
  kitsa_id: string;
  role: "KITSA_SITE_OWNER" | "CURATION_TEAM_MEMBER";
  user_ids: number[];
}) => {
  try {
    await updateTeamMembersSchema.validate(data);
    const response = await apiClient.post(
      `/curation/update/team_members`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to update team members");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating team members"
      );
    }
  }
};

// =========================
// DELETION ROUTES
// =========================

export const submitSitesForDeletion = async (data: any) => {
  try {
    await submitDeleteSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/submit-delete`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to submit sites for deletion"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while submitting sites for deletion"
      );
    }
  }
};

export const approveSiteDeletions = async (data: any) => {
  try {
    await approveDeleteSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/approve-delete`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to approve site deletions"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site deletions"
      );
    }
  }
};

export const deleteSitesImmediate = async (data: any) => {
  try {
    await immediateDeleteSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/delete-immediate`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to delete sites immediately"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting sites immediately"
      );
    }
  }
};

// =========================
// RENAME ROUTES
// =========================

export const submitSitesForRename = async (data: any) => {
  try {
    await submitRenameSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/submit-rename`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to submit sites for rename"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while submitting sites for rename"
      );
    }
  }
};

export const approveSiteRenames = async (data: any) => {
  try {
    await approveRenameSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/approve-rename`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to approve site renames"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site renames"
      );
    }
  }
};

export const renameSitesImmediate = async (data: any) => {
  try {
    await immediateRenameSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/rename-immediate`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to rename sites immediately"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while renaming sites immediately"
      );
    }
  }
};

// =========================
// LOCATION ROUTES
// =========================

export const submitSitesForLocationUpdate = async (data: any) => {
  try {
    await submitLocationSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/submit-location`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to submit sites for location update"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while submitting sites for location update"
      );
    }
  }
};

export const approveSiteLocationUpdates = async (data: any) => {
  try {
    await approveLocationSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/approve-location`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to approve site location updates"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site location updates"
      );
    }
  }
};

export const updateSiteLocationsImmediate = async (data: any) => {
  try {
    await immediateLocationSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/location-immediate`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site locations immediately"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site locations immediately"
      );
    }
  }
};

// =========================
// COORDINATES ROUTES
// =========================

export const submitSitesForCoordinatesUpdate = async (data: any) => {
  try {
    await submitCoordinatesSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/submit-coordinates`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to submit sites for coordinates update"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while submitting sites for coordinates update"
      );
    }
  }
};

export const approveSiteCoordinatesUpdates = async (data: any) => {
  try {
    await approveCoordinatesSitesSchema.validate(data);
    const response = await apiClient.post(
      `/curation/approve-coordinates`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to approve site coordinates updates"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site coordinates updates"
      );
    }
  }
};

export const updateSiteCoordinatesImmediate = async (data: any) => {
  try {
    await immediateCoordinatesSitesSchema.validate(data);
    const response = await apiClient.post(
      `/curation/coordinates-immediate`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to update site coordinates immediately"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating site coordinates immediately"
      );
    }
  }
};

// =========================
// MERGE ROUTES
// =========================

export const submitSitesForMerge = async (data: any) => {
  try {
    await submitMergeSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/submit-merge`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to submit sites for merge"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while submitting sites for merge"
      );
    }
  }
};

export const approveSiteMerges = async (data: any) => {
  try {
    await approveMergeSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/approve-merge`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to approve site merges");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while approving site merges"
      );
    }
  }
};

export const mergeSitesImmediate = async (data: any) => {
  try {
    await immediateMergeSitesSchema.validate(data);
    const response = await apiClient.post(`/curation/merge-immediate`, data);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to merge sites immediately"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while merging sites immediately"
      );
    }
  }
};
