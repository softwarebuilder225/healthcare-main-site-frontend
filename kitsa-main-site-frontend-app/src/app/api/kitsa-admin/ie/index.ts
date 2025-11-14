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
  split_yn: Yup.boolean().optional(),
  query_mapped_yn: Yup.boolean().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
  notes: Yup.string().optional(),
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

interface adminUpdateIEForm {
  trial_id: string;
  version_id: number;
  status?: string;
  notes?: string;
  tags?: string[];
}

const adminUpdateIESourceSchema = Yup.object().shape({
  trial_id: Yup.string().required(),
  version_id: Yup.number().required(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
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

export const adminFilterIESource = async (data: AdminFilterIESource) => {
  try {
    await kitsaAdminIEDashboardSchema.validate(data);
    const response = await apiClient.get("/manage/criteria/list", {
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

export const adminUpdateIESource = async (data: adminUpdateIEForm) => {
  try {
    await adminUpdateIESourceSchema.validate(data);
    const { trial_id, version_id } = data;
    const response = await apiClient.patch(
      `/manage/criteria/${trial_id}/${version_id}/update`,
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

export const adminDeleteIESource = async (data: adminDeleteTrialForm) => {
  try {
    await adminDeleteIESourceSchema.validate(data);
    const { trial_id, version_id, force } = data;
    const response = await apiClient.delete(
      `/manage/criteria/${trial_id}/${version_id}/delete`,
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
