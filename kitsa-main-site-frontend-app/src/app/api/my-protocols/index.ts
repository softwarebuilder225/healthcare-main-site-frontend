import * as Yup from "yup";
import portalClient from "../portalClient";
import apiClient from "../client";

// Schema definitions
const TrialFinderSmartSearchSchema = Yup.object().shape({
  all_keywords: Yup.array().default([]),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  query: Yup.string().default(""),
});

const MyTrialsDetailsSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const MyTrialsUpdateDetailsSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  note: Yup.string(),
  status: Yup.string(),
  tags: Yup.array(),
});

const MyTrialsAddUpdateTrialSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  add_update: Yup.string().required(),
});

const MyTrialsStatisticsSchema = Yup.object().shape({
  all_keywords: Yup.string().default(""),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
});

const MyTrialsDashboardSchema = Yup.object().shape({
  all_keywords: Yup.string().default(""),
  gender: Yup.array().default([]),
  age_range: Yup.object().default({}),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
  status: Yup.array().default(["active", "prospect", "null"]),
  org_id: Yup.string().required(),
});

const MyTrialsAddExistingTrialsSchema = Yup.object().shape({
  nct_id_list: Yup.array().required(),
  org_id_list: Yup.array(),
  trial_source: Yup.string(),
});

const MyTrialsDeleteTrialsSchema = Yup.object().shape({
  nct_id_list: Yup.array().required(),
});

const MyTrialsRequestSmartmatchSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
});

const MyTrialsCriteriaDashboardSchema = Yup.object().shape({
  nct_id: Yup.string().required(),
  version_id: Yup.number(),
  criteria_weights: Yup.object(),
});

// Interface definitions
interface TrialFinderSmartSearchData {
  all_keywords?: string[];
  gender?: string[];
  page: number;
  limit: number;
  query?: string;
}

interface MyTrialsDetailsData {
  nct_id: string;
}

interface MyTrialsUpdateDetailsData {
  nct_id: string;
  note?: string;
  status?: string;
  tags?: any[];
}

interface MyTrialsAddUpdateTrialData {
  nct_id: string;
  add_update: string;
}

interface MyTrialsStatisticsData {
  all_keywords?: string;
  gender?: string[];
  age_range?: Record<string, any>;
}

interface MyTrialsDashboardData {
  all_keywords?: string;
  gender?: string[];
  age_range?: Record<string, any>;
  page: number;
  limit: number;
  status?: string[];
  org_id: string;
}

interface MyTrialsAddExistingTrialsData {
  nct_id_list: string[];
  org_id_list?: string[];
  trial_source?: string;
}

interface MyTrialsDeleteTrialsData {
  nct_id_list: string[];
}

interface MyTrialsRequestSmartmatchData {
  nct_id: string;
}

interface MyTrialsCriteriaDashboardData {
  nct_id: string;
  version_id?: number;
  criteria_weights?: Record<string, any>;
}

interface Coordinates {
  lat: number;
  lng: number;
}

// API functions
export const trialFinderSmartSearch = async (
  data: TrialFinderSmartSearchData
) => {
  try {
    await TrialFinderSmartSearchSchema.validate(data);
    const response = await apiClient.get("/trial_finder/smart_search", {
      params: data,
    });
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch filter values");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while performing smart search"
      );
    }
  }
};

export const trialFinderTrialDetails = async (data: MyTrialsDetailsData) => {
  try {
    await MyTrialsDetailsSchema.validate(data);
    const response = await portalClient.post(
      "/trial_finder/trial_details",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial details"
      );
    }
  }
};

export const myTrialsAddUpdateTrial = async (
  data: MyTrialsAddUpdateTrialData
) => {
  try {
    await MyTrialsAddUpdateTrialSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/add_update_trial",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding/updating trial"
      );
    }
  }
};

export const myTrialsStatistics = async (data: MyTrialsStatisticsData) => {
  try {
    await MyTrialsStatisticsSchema.validate(data);
    const response = await portalClient.post("/my_trials/statistics", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial statistics"
      );
    }
  }
};

export const myTrialsDashboard = async (data: MyTrialsDashboardData) => {
  try {
    await MyTrialsDashboardSchema.validate(data);
    const { org_id, ...queryParams } = data;
    const response = await portalClient.get(`/protocol/dashboard/${org_id}`, {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while fetching trials");
    }
  }
};

export const myTrialsAddExistingTrials = async (
  data: MyTrialsAddExistingTrialsData
) => {
  try {
    await MyTrialsAddExistingTrialsSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/add_existing_trials",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding existing trials"
      );
    }
  }
};

export const myTrialsDetails = async (data: MyTrialsDetailsData) => {
  try {
    await MyTrialsDetailsSchema.validate(data);
    const response = await portalClient.post("/my_trials/trial_details", data);
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to fetch trial details");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching trial details"
      );
    }
  }
};

export const myTrialsUpdateDetails = async (
  data: MyTrialsUpdateDetailsData
) => {
  try {
    await MyTrialsUpdateDetailsSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/update_trial_details",
      data
    );
    const responseData = response.data;

    if (responseData?.status === "FAILED") {
      throw new Error(responseData.message || "Failed to update trial details");
    }

    return responseData;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while updating trial details"
      );
    }
  }
};

export const myTrialsDeleteTrials = async (data: MyTrialsDeleteTrialsData) => {
  try {
    await MyTrialsDeleteTrialsSchema.validate(data);
    const response = await portalClient.post("/my_trials/delete_trials", data);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting trials");
    }
  }
};

export const myTrialsRequestSmartmatch = async (
  data: MyTrialsRequestSmartmatchData
) => {
  try {
    await MyTrialsRequestSmartmatchSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/request_smart_match",
      data
    );
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while requesting smart match"
      );
    }
  }
};

export const myTrialsCriteriaDashboard = async (
  data: MyTrialsCriteriaDashboardData
) => {
  try {
    await MyTrialsCriteriaDashboardSchema.validate(data);
    const response = await portalClient.post(
      "/my_trials/criteria/dashboard",
      data
    );

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(
        response.data.exception || "Failed to fetch criteria dashboard"
      );
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching criteria dashboard"
      );
    }
  }
};

export const getCoordinatesFromAddress = async (
  address: string
): Promise<Coordinates> => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address
  )}&key=${apiKey}`;

  try {
    const response = await portalClient.get(apiUrl);
    const { results } = response.data;

    if (results.length > 0) {
      const { lat, lng } = results[0].geometry.location;
      return { lat, lng };
    } else {
      throw new Error("No results found for the address.");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while getting coordinates");
    }
  }
};
