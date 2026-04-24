import * as Yup from "yup";
import apiClient, { portalClient, apbApiClient } from "@/app/api/client";

const GeneralFilterValuesSchema = Yup.object().shape({
  module: Yup.string().required("Module is required"),
  org_id: Yup.number().optional(),
  protocol_id: Yup.number().optional(),
  selected_org_ids: Yup.array().of(Yup.string()).optional(),
  active_org_id: Yup.number().optional(),
  active_org_type: Yup.string().optional(),
  text_filter: Yup.string().when("module", {
    is: "site_locations",
    then: (schema) =>
      schema
        .required("text_filter is required for site_locations")
        .min(3, "Enter at least 3 characters"),
    otherwise: (schema) => schema.optional(),
  }),
  kitsa_admin: Yup.boolean().optional().default(false),
  site_selection_id: Yup.number().optional(),
});

interface GeneralFilterValuesData {
  module: string;
  org_id?: number;
  protocol_id?: number;
  deliverable_id?: number;
  selected_org_ids?: string[];
  active_org_id?: number;
  active_org_type?: string;
  text_filter?: string;
  kitsa_admin?: boolean;
  site_selection_id?: number;
  trial_id?: number;
}

export const websiteGeneralFilterValues = async (
  data: GeneralFilterValuesData
) => {
  try {
    await GeneralFilterValuesSchema.validate(data);
    const response = await apiClient.get("/general/filter_values", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error("Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching filter values"
      );
    }
  }
};

export const portalGeneralFilterValues = async (
  data: GeneralFilterValuesData
) => {
  try {
    await GeneralFilterValuesSchema.validate(data);
    const response = await portalClient.get("/general/filter_values", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error("Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching filter values"
      );
    }
  }
};

const AgenticPlatformFilterValuesSchema = Yup.object().shape({
  module: Yup.string().required("Module is required"),
  deliverable_id: Yup.number().optional(),
});

interface AgenticPlatformFilterValuesData {
  module: string;
  deliverable_id?: number;
  trial_id?: number;
}

export const agenticPlatformGeneralFilterValues = async (
  data: AgenticPlatformFilterValuesData
) => {
  try {
    await AgenticPlatformFilterValuesSchema.validate(data);
    const response = await apbApiClient.get("/general/filter_values", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error("Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching filter values"
      );
    }
  }
};
