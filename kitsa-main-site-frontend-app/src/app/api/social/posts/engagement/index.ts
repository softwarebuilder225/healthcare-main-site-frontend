import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LikePostRequest {
  post_uq_id: string;
}

export interface UnlikePostRequest {
  post_uq_id: string;
}

export interface LikePostData {
  post_uq_id: string;
  like_count: number;
}

export interface ViewPostRequest {
  post_uq_id: string;
}

export interface ViewPostData {
  post_uq_id: string;
  view_count: number;
}

export interface RepostRequest {
  post_uq_id: string;
  content?: string;
}

export interface RepostData {
  repost_uq_id: string;
  original_post_uq_id: string;
  repost_count: number;
  content: string;
  created_at: string | null;
}

export interface EngagementStatusRequest {
  post_uq_ids: string[];
}

export interface PostEngagementStatus {
  post_uq_id: string;
  user_liked: boolean;
  user_reposted: boolean;
}

/** Map of post_uq_id → engagement status */
export type EngagementStatusMap = Record<string, PostEngagementStatus>;

// ─── Validation ───────────────────────────────────────────────────────────────

const LikePostSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
});

const UnlikePostSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
});

const ViewPostSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
});

const RepostSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
  content: Yup.string().max(10000, "content must not exceed 10,000 characters").optional(),
});

const EngagementStatusSchema = Yup.object().shape({
  post_uq_ids: Yup.array()
    .of(Yup.string().required())
    .min(1, "At least one post_uq_id is required")
    .max(100, "Maximum 100 post_uq_ids per request")
    .required("post_uq_ids is required"),
});

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Like a post. Prevents duplicate likes.
 *
 * @param data.post_uq_id - Unique ID of the post to like
 * @returns Updated like count for the post
 */
export const likePost = async (
  data: LikePostRequest
): Promise<LikePostData> => {
  try {
    await LikePostSchema.validate(data);

    const response = await apiClient.post("/social/posts/like", {
      post_uq_id: data.post_uq_id,
    });

    return handleApiResponse<LikePostData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to like post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while liking the post");
  }
};

/**
 * Unlike a post. Idempotent – returns success even if the post was not previously liked.
 *
 * @param data.post_uq_id - Unique ID of the post to unlike
 * @returns Updated like count for the post
 */
export const unlikePost = async (
  data: UnlikePostRequest
): Promise<LikePostData> => {
  try {
    await UnlikePostSchema.validate(data);

    const response = await apiClient.post("/social/posts/unlike", {
      post_uq_id: data.post_uq_id,
    });

    return handleApiResponse<LikePostData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to unlike post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while unliking the post");
  }
};

/**
 * Record a view on a post. Idempotent – multiple views from the same user are all counted.
 * Should be called whenever a post is rendered in-view.
 *
 * @param data.post_uq_id - Unique ID of the post being viewed
 * @returns Updated view count for the post
 */
export const recordPostView = async (
  data: ViewPostRequest
): Promise<ViewPostData> => {
  try {
    await ViewPostSchema.validate(data);

    const response = await apiClient.post("/social/posts/view", {
      post_uq_id: data.post_uq_id,
    });

    return handleApiResponse<ViewPostData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to record post view",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while recording the post view");
  }
};

/**
 * Repost (quote-repost) a post. Cannot repost a repost.
 * Each user may repost a given post only once.
 *
 * Poster identity is determined server-side:
 * - If the user has an active_org_id → posts as organization
 * - Otherwise → posts as user
 *
 * @param data.post_uq_id - Unique ID of the post to repost
 * @param data.content - Optional quote/comment added to the repost (max 10,000 chars)
 * @returns The new repost's details and updated repost count on the original
 */
export const repostPost = async (
  data: RepostRequest
): Promise<RepostData> => {
  try {
    await RepostSchema.validate(data);

    const response = await apiClient.post("/social/posts/repost", {
      post_uq_id: data.post_uq_id,
      ...(data.content !== undefined && { content: data.content }),
    });

    return handleApiResponse<RepostData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to repost",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while reposting the post");
  }
};

/**
 * Batch-fetch the current user's engagement status (liked, reposted) for a list of posts.
 * Returns a map of post_uq_id → { user_liked, user_reposted }.
 *
 * @param data.post_uq_ids - Up to 100 post unique IDs to check
 */
export const getEngagementStatus = async (
  data: EngagementStatusRequest
): Promise<EngagementStatusMap> => {
  try {
    await EngagementStatusSchema.validate(data);

    const response = await apiClient.post("/social/posts/engagement-status", {
      post_uq_ids: data.post_uq_ids,
    });

    // Response body: { status, message, data: { [post_uq_id]: PostEngagementStatus } }
    const body = handleApiResponse<{ data: EngagementStatusMap }>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch engagement status",
    });

    return (body as any)?.data ?? {};
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching engagement status");
  }
};
