import apiClient from "@/app/api/client";

export const getUserProfile = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/${userId}`);
  return response.data;
};

export const getUserQAData = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/qa/${userId}`);
  return response.data;
};

/** Updates profile + contact fields (name, dob, company, phone, address, etc.) */
export const updateUserProfile = async (
  userId: number,
  payload: any
  // {
  //   name?: string;
  //   date_of_birth?: string;
  //   company_name?: string;
  //   phone_primary?: string;
  //   address_line1?: string;
  //   address_line2?: string;
  //   city?: string;
  //   state?: string;
  //   postal_code?: string;
  //   country?: string;
  // }
) => {
  const response = await apiClient.put(`/user/${userId}/profile`, {
    user_id: userId,
    ...payload,
  });
  return response.data;
};

/** Updates Q&A answers — key: question_name, value: answer */
export const updateUserQA = async (
  userId: number,
  answers: Record<string, any>
) => {
  const response = await apiClient.put(`/user/${userId}/qa`, {
    user_id: userId,
    answers,
  });
  return response.data;
};
