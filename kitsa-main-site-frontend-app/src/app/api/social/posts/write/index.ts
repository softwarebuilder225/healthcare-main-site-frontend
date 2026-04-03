import * as Yup from "yup";
import apiClient, { createClient } from "@/app/api/client";
import { AxiosError } from "axios";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// Post type and visibility enums (must match backend PostType enum values)
export type PostType =
  | "general"
  | "update"
  | "achievement"
  | "question"
  | "poll"
  | "repost"
  | "trial_announcement"
  | "trial_update"
  | "advertisement"
  | "highlight"
  | "publication"
  | "event"
  | "kitsa_announcement"
  | "job_posting"
  | "other";

export type VisibilityType = "public" | "network" | "organization" | "private";

// Media type
export type MediaType = "image" | "video" | "pdf" | "document";

// Validation schemas
const CreatePostSchema = Yup.object().shape({
  content: Yup.string()
    .required("content is required")
    .min(1, "content must be at least 1 character")
    .max(10000, "content must not exceed 10000 characters"),
  post_type: Yup.string()
    .oneOf(
      [
        "general",
        "update",
        "achievement",
        "question",
        "poll",
        "repost",
        "trial_announcement",
        "trial_update",
        "advertisement",
        "highlight",
        "publication",
        "event",
        "kitsa_announcement",
        "job_posting",
        "other",
      ],
      "Invalid post_type"
    )
    .optional(),
  visibility: Yup.string()
    .oneOf(
      ["public", "network", "organization", "private"],
      "Invalid visibility"
    )
    .optional(),
  tags: Yup.array()
    .of(Yup.string().max(50, "Each tag must not exceed 50 characters"))
    .max(20, "Maximum 20 tags allowed")
    .optional(),
  parent_post_id: Yup.number().optional(),
  media: Yup.array()
    .of(
      Yup.object().shape({
        file: Yup.mixed().required("File is required for media"),
        media_type: Yup.string()
          .oneOf(["image", "video", "pdf", "document"], "Invalid media_type")
          .required("media_type is required"),
        alt_text: Yup.string().optional(),
        media_order: Yup.number().min(0).optional(),
      })
    )
    .max(10, "Maximum 10 media files allowed")
    .optional(),
});

const EditPostSchema = Yup.object().shape({
  post_uq_id: Yup.string()
    .required("post_uq_id is required")
    .min(1, "post_uq_id cannot be empty"),
  content: Yup.string()
    .min(1, "content must be at least 1 character")
    .max(10000, "content must not exceed 10000 characters")
    .optional(),
  post_metadata: Yup.object().optional(),
  tags: Yup.array()
    .of(Yup.string().max(50, "Each tag must not exceed 50 characters"))
    .max(20, "Maximum 20 tags allowed")
    .optional(),
  delete_media_ids: Yup.array().of(Yup.number().min(1)).optional(),
  add_media: Yup.array()
    .of(
      Yup.object().shape({
        file: Yup.mixed().required("File is required for media"),
        media_type: Yup.string()
          .oneOf(["image", "video", "pdf", "document"], "Invalid media_type")
          .required("media_type is required"),
        alt_text: Yup.string().optional(),
        media_order: Yup.number().min(0).optional(),
      })
    )
    .max(10, "Maximum 10 media files allowed")
    .optional(),
});

const DeletePostSchema = Yup.object().shape({
  post_uq_id: Yup.string()
    .required("post_uq_id is required")
    .min(1, "post_uq_id cannot be empty"),
  media_ids: Yup.array().of(Yup.number().min(1)).optional(),
});

// Type definitions
export interface MediaItem {
  file: File;
  media_type: MediaType;
  alt_text?: string;
  media_order?: number;
}

export interface CreatePostRequest {
  content: string;
  post_type?: PostType;
  visibility?: VisibilityType;
  tags?: string[];
  parent_post_id?: number;
  media?: MediaItem[];
  post_metadata?: Record<string, any>;
}

export interface EditPostRequest {
  post_uq_id: string;
  post_type?: string;
  content?: string;
  post_metadata?: Record<string, any>;
  tags?: string[];
  delete_media_ids?: number[];
  add_media?: MediaItem[];
}

export interface DeletePostRequest {
  post_uq_id: string;
  media_ids?: number[];
}

export interface PostResponse {
  post_uq_id: string;
  user_id: number;
  organization_id?: number | null;
  content: string;
  post_metadata?: Record<string, any>;
  post_type: string;
  visibility: string;
  tags: string[];
  parent_post_id?: number | null;
  like_count: number;
  comment_count: number;
  repost_count: number;
  view_count: number;
  is_edited: boolean;
  created_at: string;
  media_count: number;
}

export interface DeletePostResponse {
  post_uq_id: string;
  deleted_at?: string | null;
  media_deleted: number;
  post_deleted: boolean;
}

/**
 * Create a new post with optional media attachments.
 *
 * The poster identity is automatically determined from the logged-in user's context:
 * - If user has active_org_id set → Post as organization
 * - Otherwise → Post as user
 *
 * @param data - Post creation data
 * @param data.content - Post text content (1-10,000 characters) - REQUIRED
 * @param data.post_type - Type of post (default: "create")
 * @param data.visibility - Visibility level (default: "public")
 * @param data.tags - Array of tags (max 20, each max 50 chars)
 * @param data.parent_post_id - ID of parent post for reposts
 * @param data.media - Array of media files with metadata (max 10)
 * @returns Created post details
 */
export const createPost = async (
  data: CreatePostRequest
): Promise<{ status: string; message: string; data: PostResponse }> => {
  try {
    await CreatePostSchema.validate(data);

    console.log("data", data);

    // If there is no media, send JSON body (backend expects a JSON model)
    if (!data.media || data.media.length === 0) {
      const payload: any = {
        content: data.content,
      };

      if (data.post_type) {
        payload.post_type = data.post_type;
      }
      if (data.visibility) {
        payload.visibility = data.visibility;
      }
      if (typeof data.parent_post_id === "number") {
        payload.parent_post_id = data.parent_post_id;
      }
      if (data.tags && data.tags.length > 0) {
        payload.tags = data.tags;
      }
      if (data.post_metadata && Object.keys(data.post_metadata).length > 0) {
        payload.post_metadata = data.post_metadata;
      }

      const response = await apiClient.post("/social/posts/create", payload);

      return handleApiResponse<{
        status: string;
        message: string;
        data: PostResponse;
      }>(response, {
        defaultErrorMessage: "Failed to create post",
      });
    }

    // If media is present, use multipart/form-data
    const customClient = createClient("website", "multipart/form-data");

    const formData = new FormData();

    // Required fields
    formData.append("content", data.content);

    // Optional fields
    if (data.post_type) {
      formData.append("post_type", data.post_type);
    }
    if (data.visibility) {
      formData.append("visibility", data.visibility);
    }
    if (typeof data.parent_post_id === "number") {
      formData.append("parent_post_id", data.parent_post_id.toString());
    }

    // Tags as JSON array
    if (data.tags && data.tags.length > 0) {
      formData.append("tags", JSON.stringify(data.tags));
    }
    // Post metadata as JSON object
    if (data.post_metadata && Object.keys(data.post_metadata).length > 0) {
      formData.append("post_metadata", JSON.stringify(data.post_metadata));
    }

    // Media files
    if (data.media && data.media.length > 0) {
      data.media.forEach((mediaItem, index) => {
        // Append file
        formData.append(`media[${index}][file]`, mediaItem.file);

        // Append media metadata
        formData.append(`media[${index}][media_type]`, mediaItem.media_type);
        formData.append(`media[${index}][alt_text]`, mediaItem.alt_text ?? "");
        if (mediaItem.media_order !== undefined) {
          formData.append(
            `media[${index}][media_order]`,
            mediaItem.media_order.toString()
          );
        }
      });
    }

    const response = await customClient.post("/social/posts/create", formData);

    return handleApiResponse<{
      status: string;
      message: string;
      data: PostResponse;
    }>(response, {
      defaultErrorMessage: "Failed to create post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while creating post");
  }
};

/**
 * Edit an existing post with optional media management.
 *
 * Permissions:
 * - Must be the post creator OR
 * - Organization admin/superadmin can edit posts from their organization
 *
 * @param data - Post edit data
 * @param data.post_uq_id - Unique ID of the post to edit - REQUIRED
 * @param data.content - Updated post text (1-10,000 characters)
 * @param data.tags - Updated list of tags (max 20, each max 50 chars)
 * @param data.delete_media_ids - IDs of media to delete
 * @param data.add_media - Media files to add (max 10 total per post)
 * @returns Updated post details
 */
export const editPost = async (
  data: EditPostRequest
): Promise<{ status: string; message: string; data: PostResponse }> => {
  try {
    await EditPostSchema.validate(data);

    // If there is no media to add, send JSON body (backend expects a JSON model)
    if (!data.add_media || data.add_media.length === 0) {
      const payload: any = {
        post_uq_id: data.post_uq_id,
      };

      if (data.content !== undefined) {
        payload.content = data.content;
      }
      if (data.tags !== undefined) {
        payload.tags = data.tags;
      }
      if (data.delete_media_ids && data.delete_media_ids.length > 0) {
        payload.delete_media_ids = data.delete_media_ids;
      }

      if (data.post_metadata && Object.keys(data.post_metadata).length > 0) {
        payload.post_metadata = data.post_metadata;
      }

      const response = await apiClient.put("/social/posts/edit", payload);

      return handleApiResponse<{
        status: string;
        message: string;
        data: PostResponse;
      }>(response, {
        defaultErrorMessage: "Failed to edit post",
      });
    }

    // If media is present, use multipart/form-data
    const customClient = createClient("website", "multipart/form-data");

    const formData = new FormData();

    // Required fields
    formData.append("post_uq_id", data.post_uq_id);

    // Optional fields
    if (data.content !== undefined) {
      formData.append("content", data.content);
    }

    // Tags as JSON array
    if (data.tags !== undefined) {
      formData.append("tags", JSON.stringify(data.tags));
    }

    // Delete media IDs as JSON array
    if (data.delete_media_ids && data.delete_media_ids.length > 0) {
      formData.append(
        "delete_media_ids",
        JSON.stringify(data.delete_media_ids)
      );
    }

    // Add media files
    if (data.add_media && data.add_media.length > 0) {
      data.add_media.forEach((mediaItem, index) => {
        // Append file
        formData.append(`add_media[${index}][file]`, mediaItem.file);

        // Append media metadata
        formData.append(
          `add_media[${index}][media_type]`,
          mediaItem.media_type
        );
        formData.append(
          `add_media[${index}][alt_text]`,
          mediaItem.alt_text ?? ""
        );
        if (mediaItem.media_order !== undefined) {
          formData.append(
            `add_media[${index}][media_order]`,
            mediaItem.media_order.toString()
          );
        }
      });
    }

    const response = await customClient.put("/social/posts/edit", formData);

    return handleApiResponse<{
      status: string;
      message: string;
      data: PostResponse;
    }>(response, {
      defaultErrorMessage: "Failed to edit post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while editing post");
  }
};

/**
 * Delete a post or specific media from a post.
 *
 * Permissions:
 * - Post creator can delete their own post/media
 * - Organization admin/superadmin can delete posts/media from their organization
 * - Kitsa admin/superadmin can delete any post/media
 *
 * Behavior:
 * - If media_ids provided: Delete only those specific media files (keep post)
 * - If media_ids not provided: Delete entire post (soft delete) + cleanup all media
 *
 * @param data - Post delete request
 * @param data.post_uq_id - Unique ID of the post - REQUIRED
 * @param data.media_ids - Optional array of media IDs to delete (if provided, only media is deleted, not the post)
 * @returns Deletion confirmation with timestamp and media count
 */
export const deletePost = async (
  data: DeletePostRequest
): Promise<{ status: string; message: string; data: DeletePostResponse }> => {
  try {
    await DeletePostSchema.validate(data);

    // Build payload
    const payload: any = {
      post_uq_id: data.post_uq_id,
    };

    if (data.media_ids && data.media_ids.length > 0) {
      payload.media_ids = data.media_ids;
    }

    const response = await apiClient.post("/social/posts/delete", payload);

    return handleApiResponse<{
      status: string;
      message: string;
      data: DeletePostResponse;
    }>(response, {
      defaultErrorMessage: "Failed to delete post",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while deleting post");
  }
};
