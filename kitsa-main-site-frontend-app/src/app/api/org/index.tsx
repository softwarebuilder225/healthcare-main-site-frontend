import * as Yup from "yup";
import apiClient from "../client";

const GetOrgUsersSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

interface GetOrgUsersData {
  page: number;
  limit: number;
}

export const getOrgUsers = async (data: GetOrgUsersData) => {
  try {
    await GetOrgUsersSchema.validate(data);
    const response = await apiClient.get("/organization/get_org_users", {
      params: data,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.exception || "Failed to fetch org users");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching org users");
    }
  }
};
