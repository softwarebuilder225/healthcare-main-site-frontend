import * as Yup from "yup";
import apiClient from "../client";

// Schema definitions
const TrialFinderSmartSearchSchema = Yup.object().shape({
  query: Yup.string().optional(),
  conditions: Yup.array().of(Yup.string()).default([]),
  interventions: Yup.array().of(Yup.string()).default([]),
  sponsors: Yup.array().of(Yup.string()).default([]),
  all_keywords: Yup.array().of(Yup.string()).default([]),
  gender: Yup.array().of(Yup.string()).default([]),
  age_range: Yup.object({
    adult: Yup.boolean(),
    child: Yup.boolean(),
    older_adult: Yup.boolean(),
  }).default({}),
  study_phases: Yup.array().of(Yup.string()).default([]),
  study_types: Yup.array().of(Yup.string()).default([]),
  trial_statuses: Yup.array().of(Yup.string()).default([]),
  study_start_date: Yup.string(),
  country: Yup.string(),
  page: Yup.number().default(0).required(),
  limit: Yup.number().default(10).required(),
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
interface AgeRange {
  adult?: boolean;
  child?: boolean;
  older_adult?: boolean;
}

interface TrialFinderSmartSearchData {
  query: string;
  conditions?: string[];
  interventions?: string[];
  sponsors?: string[];
  all_keywords?: string[];
  gender?: string[];
  age_range?: AgeRange;
  study_phases?: string[];
  study_types?: string[];
  trial_statuses?: string[];
  study_start_date?: string;
  country?: string;
  page: number;
  limit: number;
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

// Helper to build query params expected by the backend (with [] keys for arrays)
const buildSmartSearchParams = (data: TrialFinderSmartSearchData) => {
  const params: Record<string, any> = {
    query: data.query,
    page: data.page,
    limit: data.limit,
  };

  const pushArray = (key: string, arr?: string[]) => {
    if (arr && arr.length) params[key] = arr;
  };

  pushArray("conditions[]", data.conditions);
  pushArray("interventions[]", data.interventions);
  pushArray("sponsors[]", data.sponsors);
  pushArray("all_keywords[]", data.all_keywords);
  pushArray("gender[]", data.gender);
  pushArray("study_phases[]", data.study_phases);
  pushArray("study_types[]", data.study_types);
  pushArray("trial_statuses[]", data.trial_statuses);

  if (data.study_start_date) params.study_start_date = data.study_start_date;
  if (data.country) params.country = data.country;

  if (data.age_range) {
    const { adult, child, older_adult } = data.age_range;
    if (typeof adult === "boolean") params.adult = adult;
    if (typeof child === "boolean") params.child = child;
    if (typeof older_adult === "boolean") params.older_adult = older_adult;
  }

  return params;
};

// API functions
export const trialFinderSmartSearch = async (
  data: TrialFinderSmartSearchData
) => {
  try {
    await TrialFinderSmartSearchSchema.validate(data);
    const params = buildSmartSearchParams(data);
    const response = await apiClient.get("/trial_finder/smart_search", { params });
    return response.data;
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
    const response = await apiClient.post("/trial_finder/trial_details", data);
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
    const response = await apiClient.post("/my_trials/add_update_trial", data);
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
    const response = await apiClient.post("/my_trials/statistics", data);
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
    const response = await apiClient.post("/my_trials/dashboard", data);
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
    const response = await apiClient.post(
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
    const response = await apiClient.post("/my_trials/trial_details", data);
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
    const response = await apiClient.post(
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
    const response = await apiClient.post("/my_trials/delete_trials", data);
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
    const response = await apiClient.post(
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
    const response = await apiClient.post(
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
    const response = await apiClient.get(apiUrl);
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
