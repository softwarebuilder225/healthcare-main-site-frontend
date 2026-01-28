import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { AxiosError } from "axios";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Entity types
export type EntityType = "USER" | "ORG";

// Follow/Unfollow request schema
const FollowRequestSchema = Yup.object().shape({
  following_type: Yup.string()
    .oneOf(["USER", "ORG"], "following_type must be USER or ORG")
    .required("following_type is required"),
  following_id: Yup.number()
    .required("following_id is required")
    .min(1, "following_id must be at least 1"),
});

// List follow request schema
const ListFollowRequestSchema = Yup.object().shape({
  entity_type: Yup.string()
    .oneOf(["USER", "ORG"], "entity_type must be USER or ORG")
    .required("entity_type is required"),
  entity_id: Yup.number()
    .required("entity_id is required")
    .min(1, "entity_id must be at least 1"),
  list_type: Yup.string()
    .oneOf(["followers", "following"], "list_type must be 'followers' or 'following'")
    .required("list_type is required"),
  page: Yup.number()
    .min(0, "page must be at least 0")
    .default(0),
  limit: Yup.number()
    .min(1, "limit must be at least 1")
    .max(100, "limit must not exceed 100")
    .default(20),
});

// Type definitions
export interface CreateFollowRequest {
  following_type: EntityType;
  following_id: number;
}

export interface RemoveFollowRequest {
  following_type: EntityType;
  following_id: number;
}

export interface ListFollowRequest {
  entity_type: EntityType;
  entity_id: number;
  list_type: "followers" | "following";
  page?: number;
  limit?: number;
}

export interface EntityInfo {
  entity_type: string;
  entity_id: number;
  name: string;
  photo_url?: string | null;
  profile_id?: string | null;
}

export interface ListFollowResponse {
  status: string;
  message: string;
  data: {
    data: EntityInfo[];
    pagination: {
      total_count: number;
      page: number;
      limit: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };
}

/**
 * Create a follow relationship.
 * The follower is automatically determined from the logged-in user's context:
 * - If user has active_org_id set → Organization is following
 * - Otherwise → User is following
 */
export const createFollow = async (
  data: CreateFollowRequest
): Promise<{ status: string; message: string; data: any }> => {
  try {
    await FollowRequestSchema.validate(data);

    const response = await apiClient.post("/social/follow", {
      following_type: data.following_type,
      following_id: data.following_id,
    });

    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to create follow relationship",
    });
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          error.response?.data?.message ||
          "Invalid request data for creating follow relationship"
      );
    }
    handleApiError(
      error,
      "An unexpected error occurred while creating follow relationship"
    );
  }
};

/**
 * Remove a follow relationship.
 * The follower is automatically determined from the logged-in user's context:
 * - If user has active_org_id set → Organization is unfollowing
 * - Otherwise → User is unfollowing
 */
export const removeFollow = async (
  data: RemoveFollowRequest
): Promise<{ status: string; message: string; data: any }> => {
  try {
    await FollowRequestSchema.validate(data);

    const response = await apiClient.delete("/social/unfollow", {
      data: {
        following_type: data.following_type,
        following_id: data.following_id,
      },
    });

    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to remove follow relationship",
    });
  } catch (error) {
    if (error instanceof AxiosError && error.code === "ERR_BAD_REQUEST") {
      throw new Error(
        error.response?.data?.details?.detail ||
          error.response?.data?.message ||
          "Invalid request data for removing follow relationship"
      );
    }
    handleApiError(
      error,
      "An unexpected error occurred while removing follow relationship"
    );
  }
};

/**
 * Get list of followers or following for an entity.
 * Returns paginated list with entity details (name, photo_url, profile_id for orgs).
 */
export const listFollow = async (
  data: ListFollowRequest
): Promise<ListFollowResponse> => {
  try {
    await ListFollowRequestSchema.validate(data);

    const { entity_type, entity_id, list_type, page = 0, limit = 20 } = data;

    const response = await apiClient.get("/social/follow/list", {
      params: {
        entity_type,
        entity_id,
        list_type,
        page,
        limit,
      },
    });

    return handleApiResponse<ListFollowResponse>(response, {
      defaultErrorMessage: "Failed to fetch follow list",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching follow list"
    );
  }
};

