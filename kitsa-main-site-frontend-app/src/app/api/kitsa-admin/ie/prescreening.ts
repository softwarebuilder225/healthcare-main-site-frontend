import * as Yup from "yup";
import apiClient from "../../client";

const filterPrescreeningSchema = Yup.object().shape({
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  org_id: Yup.number().optional(),
  status: Yup.array().optional().nullable(),
  trial_name: Yup.string().optional().nullable(),
  tags: Yup.array().optional().nullable(),
  notes: Yup.string().optional().nullable(),
});

const updatePrescreeningSchema = Yup.object().shape({
  prescreening_id: Yup.number().required(),
  status: Yup.string().optional(),
  notes: Yup.string().optional(),
  tags: Yup.array().of(Yup.string()).optional(),
});

export const adminFilterPrescreenings = async (data: any) => {
  try {
    await filterPrescreeningSchema.validate(data);

    const params: Record<string, string | number | undefined> = {
      page: data.page,
      limit: data.limit,
      org_id: data.org_id,
      status: data?.status,
      trial_name: data?.trial_name,
      tags: data?.tags,
      notes: data?.notes,
    };
    const response = await apiClient.get("/manage/ie/prescreening/list", {
      params,
    });
    const responseData = response.data;

    if (responseData.status !== "success") {
      throw new Error(responseData.message || "Failed to add organization");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching prescreenings"
      );
    }
  }
};

export const adminUpdatePrescreeningDetails = async (data: any) => {
  try {
    await updatePrescreeningSchema.validate(data);
    const { prescreening_id } = data;
    const response = await apiClient.patch(
      `/manage/ie/prescreening/${prescreening_id}/update`,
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

const adminDeletePrescreeningSchema = Yup.object().shape({
  prescreening_id_list: Yup.array().of(Yup.number()).required(),
  permanently_delete: Yup.boolean().default(false).optional(),
});

export const adminDeletePrescreenings = async (data: any) => {
  try {
    await adminDeletePrescreeningSchema.validate(data);
    const response = await apiClient.post(
      `/manage/ie/prescreening/delete`,
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to delete prescreenings");
    }

    return responseData.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting prescreenings"
      );
    }
  }
};
