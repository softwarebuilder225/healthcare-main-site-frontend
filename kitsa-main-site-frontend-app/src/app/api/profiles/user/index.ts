import apiClient from "@/app/api/client";

export const getUserProfile = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/${userId}`);
  return response.data;
};

export const getUserQAData = async (userId: number) => {
  const response = await apiClient.get(`/profile/user/qa/${userId}`);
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
