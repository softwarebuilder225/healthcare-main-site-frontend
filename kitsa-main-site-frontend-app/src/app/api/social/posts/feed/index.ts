import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";
import { SocialPost } from "@/types/social";

// Feed request schema
const FeedRequestSchema = Yup.object().shape({
  page: Yup.number().required(),
  limit: Yup.number().required(),
});

// Type definitions
export interface GetFeedRequest {
  page?: number;
  limit?: number;
}

/**
 * Get personalized feed of posts for the logged-in user.
 * 
 * Feed includes:
 * - Posts from users and organizations that the user follows
 * - User's own posts
 * - Only public posts (visibility=public)
 * - Ordered by created_at DESC (newest first)
 * 
 * The user_id is automatically determined from the authentication context.
 * 
 * @param data - Feed request parameters
 * @param data.page - Page number for pagination (0-based, default: 0)
 * @param data.limit - Number of posts per page (1-100, default: 20)
 * @returns Feed response with posts and pagination metadata
 */
export const getFeed = async (
  data: GetFeedRequest = {}
): Promise<any> => {
  try {
    await FeedRequestSchema.validate(data);

    const { page = 0, limit = 20 } = data;

    const response = await apiClient.get("/social/feed", {
      params: {
        page,
        limit,
      },
    });

    return handleApiResponse(response, {
      defaultErrorMessage: "Failed to fetch feed",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while fetching feed"
    );
  }
};

/**
 * Fetch a single post by its unique ID.
 * Unlike the feed endpoint, the single-post response includes
 * the nested `original_post` for repost-type posts.
 *
 * @param post_uq_id - The unique ID of the post to fetch
 * @returns The full SocialPost object (with original_post if applicable)
 */
export const getPost = async (post_uq_id: string): Promise<SocialPost | null> => {
  try {
    const response = await apiClient.get(`/social/posts/${post_uq_id}`);
    return handleApiResponse<SocialPost>(response, {
      defaultErrorMessage: "Failed to fetch post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching post");
    return null;
  }
};

