import * as Yup from "yup";
import apiClient from "../../client";

const recurringCreateSchema = Yup.object().shape({
  pipeline_id: Yup.string().required(),
  recurring_run_name: Yup.string().required(),
  schedule_type: Yup.string()
    .oneOf(["interval", "cron", "daily", "weekly", "monthly"])
    .required(),
  schedule_expression: Yup.string().required(),
  start_date: Yup.string().optional(),
  end_date: Yup.string().optional(),
  status: Yup.string()
    .oneOf(["active", "disabled", "paused", "expired"])
    .required(),
});

const recurringUpdateSchema = Yup.object().shape({
  id: Yup.number().required(),
  pipeline_id: Yup.string().required(),
  recurring_run_name: Yup.string().required(),
  schedule_type: Yup.string()
    .oneOf(["interval", "cron", "daily", "weekly", "monthly"])
    .required(),
  schedule_expression: Yup.string().required(),
  start_date: Yup.string().optional(),
  end_date: Yup.string().optional(),
  status: Yup.string()
    .oneOf(["active", "disabled", "paused", "expired"])
    .required(),
});

export const createRecurringRun = async (data: any) => {
  try {
    await recurringCreateSchema.validate(data);

    const { pipeline_id, ...others } = data;
    const response = await apiClient.post(
      `/manage/pipelines/recurring-run/create/${pipeline_id}`,
      others
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to create recurring run"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while creating recurring run"
      );
    }
  }
};

export const updateRecurringRun = async (data: any) => {
  try {
    await recurringUpdateSchema.validate(data);

    const { id, pipeline_id, ...others } = data;
    const response = await apiClient.put(
      `/manage/pipelines/recurring-run/update/${pipeline_id}/${id}`,
      others
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to update recurring run"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating recurring run"
      );
    }
  }
};

export const deleteRecurringRun = async (
  pipeline_id: string,
  recurring_run_id: number
) => {
  try {
    const response = await apiClient.delete(
      `/manage/pipelines/recurring-run/delete/${pipeline_id}/${recurring_run_id}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to delete recurring run"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting recurring run"
      );
    }
  }
};
