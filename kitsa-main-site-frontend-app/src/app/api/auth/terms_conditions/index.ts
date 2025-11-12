import * as Yup from "yup";
import apiClient from "../../client";

/**
 * Data to record acceptance/rejection/pending for the latest Terms & Conditions.
 * Backend currently requires org_id and user_id in the body (validated before route mutation).
 */
export type AcceptLatestTCInput = {
  tc_accept: boolean | null;
  user_id: number;
  org_id: number;
};

export interface LatestTermsConditionsDef {
  id: number;
  version: string;
  description: string | null;
  active: boolean;
  content: string;
  created_at: string;
  updated_at: string;
  // New: backend may include user/org-contextual acceptance
  tc_accept?: boolean | null;
}

export interface TermsConditionsAcceptResponse {
  tc_id: number;
  org_id: number;
  user_id: number;
  tc_accept: boolean | null;
  version: string;
  definition_active: boolean;
  created_at: string;
}

// Validate tc_accept, user_id, org_id
const AcceptSchema = Yup.object({
  tc_accept: Yup.boolean().nullable().required("tc_accept is required"),
  user_id: Yup.number().integer().required("user_id is required"),
  org_id: Yup.number().integer().required("org_id is required"),
})
  .noUnknown(true)
  .strict(true);

/**
 * POST /user/tc/accept
 * Must send { tc_accept, user_id, org_id } to satisfy backend validation.
 */
export const acceptLatestTermsConditions = async (
  data: AcceptLatestTCInput
): Promise<TermsConditionsAcceptResponse> => {
  try {
    await AcceptSchema.validate({
      tc_accept: data.tc_accept,
      user_id: data.user_id,
      org_id: data.org_id,
    });

    const response = await apiClient.post("/user/tc/accept", {
      tc_accept: data.tc_accept,
      user_id: data.user_id,
      org_id: data.org_id,
    });

    if (response.status === 200) {
      return response.data;
    }
    throw new Error(
      response.data?.detail || "Failed to record Terms & Conditions acceptance"
    );
  } catch (error: any) {
    if (error instanceof Yup.ValidationError) {
      throw new Error(`Validation error: ${error.message}`);
    }
    if (error?.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }
    throw error instanceof Error
      ? error
      : new Error("Unexpected error while recording acceptance");
  }
};

const LatestDefQuerySchema = Yup.object({
  active_only: Yup.boolean().notRequired(),
  // New: optional org_id in query
  org_id: Yup.number().integer().notRequired(),
})
  .noUnknown(true)
  .strict(true);

/**
 * GET /user/tc/def/latest
 * Now supports optional org_id in query.
 */
export const getLatestTermsConditionsDef = async (
  activeOnly: boolean = true,
  orgId?: number
): Promise<LatestTermsConditionsDef> => {
  try {
    await LatestDefQuerySchema.validate({
      active_only: activeOnly,
      org_id: orgId,
    });

    const params: Record<string, any> = { active_only: activeOnly };
    if (typeof orgId === "number" && !Number.isNaN(orgId)) {
      params.org_id = orgId;
    }

    const response = await apiClient.get("/user/tc/def/latest", { params });

    if (response.status === 200) {
      return response.data;
    }
    throw new Error(
      response.data?.detail || "Failed to fetch latest Terms & Conditions"
    );
  } catch (error: any) {
    if (error instanceof Yup.ValidationError) {
      throw new Error(`Validation error: ${error.message}`);
    }
    if (error?.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }
    throw error instanceof Error
      ? error
      : new Error("Unexpected error while fetching latest Terms & Conditions");
  }
};
