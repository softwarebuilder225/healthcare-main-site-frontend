import * as Yup from "yup";
import apiClient from "../client";

const ChangePasswordDataSchema = Yup.object().shape({
  current_password: Yup.string(),
  new_password: Yup.string().required(),
  user_id: Yup.string().required(),
});

interface ChangePasswordData {
  current_password: string;
  new_password: string;
  user_id: string;
}

export const changePassword = async (data: ChangePasswordData) => {
  try {
    await ChangePasswordDataSchema.validate(data);
    const response = await apiClient.post("/auth/change-password", data);

    if (response.status === 200) {
      return response.data.data;
    } else {
      throw new Error(response.data.exception || "Failed to change password");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while changing password");
    }
  }
};
