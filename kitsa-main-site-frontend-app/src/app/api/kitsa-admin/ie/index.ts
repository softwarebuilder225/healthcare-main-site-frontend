import * as Yup from "yup";
import apiClient from "../../client";

interface AdminFilterIESource {
  trial_id?: string;
  version_name?: string;
  split_yn?: boolean;
  query_mapped_yn?: boolean;
  tags?: string[];
  notes?: string;
  page: number;
  limit: number;
}

const kitsaAdminIEDashboardSchema = Yup.object().shape({
  trial_id: Yup.string().optional(),
  version_name: Yup.string().optional(),
  split_yn: Yup.boolean().optional().nullable().default(null),
  query_mapped_yn: Yup.boolean().optional().nullable().default(null),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

interface SponsorInfo {
  name: string;
  agency_class?: string;
  lead_or_collaborator?: string;
}

interface BasicCriteria {
  criteria_id: number;
  criteria_type: string;
  criteria_text: "minimum_age" | "maximum_age" | "gender";
}

interface adminUpdateIEForm {
  trial_id: string;
  version_id: number;
  version_name?: string;
  trial_display_name?: string;
  trial_title?: string;
  conditions?: string[];
  sponsors?: SponsorInfo[];
  eligibility_criteria?: string;
  basic_criteria?: BasicCriteria[];
  notes?: string;
  tags?: string[];
}

interface adminUpdateIEOrgAssignmentForm {
  trial_id: string;
  version_id: number;
  org_ids: number[];
  permanently_delete?: boolean;
}

interface IESplitEditData {
  trial_id: string;
  version_id: number;
  criteria?: any[];
}

interface IESplitGenerateData {
  trial_id: string;
  version_id: number;
  source_criteria?: string;
  confirm: boolean;
}

const adminCreateIESourceSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().optional().nullable(),
  version_name: Yup.string().required(),
  trial_title: Yup.string().optional(),
  trial_display_name: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).required(),
  sponsors: Yup.array().of(
    Yup.object().shape({
      name: Yup.string().required(),
      agency_class: Yup.string().optional(),
      lead_or_collaborator: Yup.string().optional(),
    })
  ),
  eligibility_criteria: Yup.string().required(),
  basic_criteria: Yup.array().of(
    Yup.object().shape({
      criteria_id: Yup.number().required(),
      criteria_type: Yup.string()
        .oneOf(["gender", "minimum_age", "maximum_age"])
        .required(),
      criteria_text: Yup.string().required(),
    })
  ),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const adminUpdateIESourceSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  version_name: Yup.string().optional(),
  trial_title: Yup.string().optional(),
  trial_display_name: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).optional(),
  sponsors: Yup.array().of(
    Yup.object().shape({
      name: Yup.string().required(),
      agency_class: Yup.string().optional(),
      lead_or_collaborator: Yup.string().optional(),
    })
  ),
  eligibility_criteria: Yup.string().optional(),
  basic_criteria: Yup.array().of(
    Yup.object().shape({
      criteria_id: Yup.number().required(),
      criteria_type: Yup.string()
        .oneOf(["gender", "minimum_age", "maximum_age"])
        .required(),
      criteria_text: Yup.string().required(),
    })
  ),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

const adminUpdateIESourceOrgAssignmentsSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  org_ids: Yup.array().of(Yup.number().required()).required(),
  permanently_delete: Yup.boolean().optional().default(false),
});

const kitsaAdminIESplitEditSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  criteria: Yup.array().optional(),
});

const kitsaAdminIESplitGenerateSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  source_criteria: Yup.string().optional(),
  confirm: Yup.boolean().required(),
});

interface adminDeleteTrialForm {
  trial_id: string;
  version_id: number;
  force?: boolean;
}

const adminDeleteIESourceSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  force: Yup.boolean().optional().default(false),
});

export const adminCreateIESource = async (data: any) => {
  try {
    await adminCreateIESourceSchema.validate(data);
    const response = await apiClient.post(`/manage/ie/create`, data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to create IESource");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while creating IESource.");
    }
  }
};

export const adminFilterIESource = async (data: AdminFilterIESource) => {
  try {
    await kitsaAdminIEDashboardSchema.validate(data);
    const response = await apiClient.get("/manage/ie/list", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to filter IE Source");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching IE source");
    }
  }
};

export const adminGetIESource = async (trialId: string, versionId: number) => {
  try {
    const response = await apiClient.get(
      `/manage/ie/${trialId}/${versionId}/details`
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to get IE Source");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while retrieving IE source"
      );
    }
  }
};

export const adminUpdateIESource = async (data: adminUpdateIEForm) => {
  try {
    await adminUpdateIESourceSchema.validate(data);
    const { trial_id, version_id } = data;
    const response = await apiClient.patch(
      `/manage/ie/${trial_id}/${version_id}/update`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update IESource details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating IESource details"
      );
    }
  }
};

export const adminUpdateIESourceOrgAssignments = async (
  data: adminUpdateIEOrgAssignmentForm
) => {
  try {
    await adminUpdateIESourceOrgAssignmentsSchema.validate(data);
    const { trial_id, version_id } = data;
    const response = await apiClient.patch(
      `/manage/ie/${trial_id}/${version_id}/org`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message ||
          "Failed to update IESource organization assignments"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating IESource organization assignments"
      );
    }
  }
};

export const adminDeleteIESource = async (data: adminDeleteTrialForm) => {
  try {
    await adminDeleteIESourceSchema.validate(data);
    const { trial_id, version_id, force } = data;
    const response = await apiClient.delete(
      `/manage/ie/${trial_id}/${version_id}/delete`,
      {
        params: { force },
      }
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete IE Source");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting IE Source");
    }
  }
};

export const adminGetIESplitDetails = async (
  trial_id: string,
  version_id: number
) => {
  try {
    const response = await apiClient.get(
      `/manage/ie/${trial_id}/${version_id}/split/details`
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch split detail");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching split detail"
      );
    }
  }
};

export const adminUpdateIESplit = async (data: IESplitEditData) => {
  try {
    await kitsaAdminIESplitEditSchema.validate(data);
    const { trial_id, version_id } = data;
    const response = await apiClient.patch(
      `/manage/ie/${trial_id}/${version_id}/split/edit`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData.message || "Failed to edit split");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing split");
    }
  }
};

export const adminGenerateIESplit = async (data: IESplitGenerateData) => {
  try {
    await kitsaAdminIESplitGenerateSchema.validate(data);

    const { trial_id, version_id } = data;
    const response = await apiClient.post(
      `/manage/ie/${trial_id}/${version_id}/split/generate`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to generate split");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while generating split");
    }
  }
};
