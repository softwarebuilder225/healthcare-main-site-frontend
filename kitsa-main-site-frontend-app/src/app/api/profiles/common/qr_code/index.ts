import * as Yup from "yup";

import apiClient from "@/app/api/client";

const GetSiteQRRedirectSchema = Yup.object().shape({
  kitsa_id: Yup.string().required("kitsa_id is required"),
});

const GetOrgQRRedirectSchema = Yup.object().shape({
  org_uq_id: Yup.string().required("org_uq_id is required"),
});

export const getSiteQRRedirect = async (data: { kitsa_id: string }) => {
  try {
    await GetSiteQRRedirectSchema.validate(data);
    const response = await apiClient.get(`/profile/sites/qrs/${data.kitsa_id}`);

    // The proxy now handles redirects and returns JSON with redirect_url
    if (response.data?.redirect_url) {
      return {
        status: "success",
        redirect_url: response.data.redirect_url,
        kitsa_id: data.kitsa_id,
      };
    }

    if (response.data?.status === "success" && response.data?.redirect_url) {
      return response.data;
    }

    throw new Error("No redirect URL found in response");
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting site QR redirect"
      );
    }
  }
};

export const getOrgQRRedirect = async (data: { org_uq_id: string }) => {
  try {
    await GetOrgQRRedirectSchema.validate(data);

    const response = await apiClient.get(`/profile/org/qro/${data.org_uq_id}`);

    // The proxy now handles redirects and returns JSON with redirect_url
    if (response.data?.redirect_url) {
      return {
        status: "success",
        redirect_url: response.data.redirect_url,
        org_uq_id: data.org_uq_id,
      };
    }

    if (response.data?.status === "success" && response.data?.redirect_url) {
      return response.data;
    }

    throw new Error("No redirect URL found in response");
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting organization QR redirect"
      );
    }
  }
};

export const getUserQRRedirect = async (data: { user_uq_id: string }) => {
  try {
    const response = await apiClient.get(
      `/profile/user/qru/${data.user_uq_id}`
    );

    // The proxy now handles redirects and returns JSON with redirect_url
    if (response.data?.redirect_url) {
      return {
        status: "success",
        redirect_url: response.data.redirect_url,
        user_uq_id: data.user_uq_id,
      };
    }

    if (response.data?.status === "success" && response.data?.redirect_url) {
      return response.data;
    }

    throw new Error("No redirect URL found in response");
  } catch (error: any) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while getting user QR redirect"
      );
    }
  }
};
