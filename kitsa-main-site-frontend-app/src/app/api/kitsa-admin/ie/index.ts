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
  prescreening_id: number;
  status?: string;
  notes?: string;
  tags?: string[];
}

const adminUpdateTrialSchema = Yup.object().shape({
  prescreening_id: Yup.number().required(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

interface adminDeleteTrialForm {
  prescreening_id_list: number[];
  permanently_delete?: boolean;
}

const adminDeleteIESourceSchema = Yup.object().shape({
  prescreening_id_list: Yup.array().of(Yup.number()).required(),
  permanently_delete: Yup.boolean().optional(),
});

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

export const adminUpdateIESource = async (data: adminUpdateIEForm) => {
  try {
    await adminUpdateTrialSchema.validate(data);
    const { prescreening_id } = data;
    const response = await apiClient.patch(
      `/prescreening/${prescreening_id}/update`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(
        responseData.message || "Failed to update prescreening details"
      );
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating prescreening details"
      );
    }
  }
};

export const adminDeleteIESource = async (data: adminDeleteTrialForm) => {
  try {
    await adminDeleteIESourceSchema.validate(data);
    const response = await apiClient.post(`/manage/prescreening/delete`, data);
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
