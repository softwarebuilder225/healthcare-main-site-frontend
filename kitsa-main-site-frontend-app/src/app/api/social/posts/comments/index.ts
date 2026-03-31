import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CreateCommentRequest {
  post_uq_id: string;
  content: string;
  parent_comment_id?: number | null;
}

export interface CreateCommentData {
  comment_id: number;
  post_uq_id: string;
  user_id: number;
  parent_comment_id: number | null;
  content: string;
  like_count: number;
  reply_count: number;
  status: string;
  is_edited: boolean;
  created_at: string | null;
  post_comment_count: number;
}

export interface ListCommentsRequest {
  post_uq_id: string;
  page?: number;
  limit?: number;
  replies_limit?: number;
}

export interface CommentItem {
  comment_id: number;
  user_id: number;
  author_name: string | null;
  author_photo_url: string | null;
  parent_comment_id: number | null;
  content: string;
  like_count: number;
  reply_count: number;
  is_edited: boolean;
  edited_at: string | null;
  created_at: string | null;
  replies: CommentItem[];
}

export interface CommentPagination {
  total_items: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface ListCommentsData {
  comments: CommentItem[];
  post_uq_id: string;
  post_comment_count: number;
  pagination: CommentPagination;
}

export interface DeleteCommentRequest {
  comment_id: number;
}

export interface DeleteCommentData {
  comment_id: number;
  deleted_at: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

const CreateCommentSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
  content: Yup.string()
    .required("content is required")
    .min(1, "content must be at least 1 character")
    .max(2000, "content must not exceed 2,000 characters"),
  parent_comment_id: Yup.number().nullable().optional(),
});

const ListCommentsSchema = Yup.object().shape({
  post_uq_id: Yup.string().required("post_uq_id is required"),
  page: Yup.number().min(0).optional(),
  limit: Yup.number().min(1).max(100).optional(),
  replies_limit: Yup.number().min(0).max(20).optional(),
});

const DeleteCommentSchema = Yup.object().shape({
  comment_id: Yup.number().required("comment_id is required"),
});

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Create a comment or reply on a post.
 *
 * @param data.post_uq_id - Unique ID of the post to comment on
 * @param data.content - Comment text (1–2,000 characters)
 * @param data.parent_comment_id - ID of the parent comment for replies; omit or null for top-level comments
 * @returns The created comment with metadata and updated post comment count
 */
export const createComment = async (
  data: CreateCommentRequest
): Promise<CreateCommentData> => {
  try {
    await CreateCommentSchema.validate(data);

    const response = await apiClient.post("/social/posts/comments/create", {
      post_uq_id: data.post_uq_id,
      content: data.content,
      parent_comment_id: data.parent_comment_id ?? null,
    });

    return handleApiResponse<CreateCommentData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to create comment",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while creating the comment");
  }
};

/**
 * Get paginated comments for a post, with inline replies nested under each comment.
 *
 * @param data.post_uq_id - Unique ID of the post
 * @param data.page - Page number (0-based, default 0)
 * @param data.limit - Top-level comments per page (1–100, default 20)
 * @param data.replies_limit - Max replies inlined per comment (0–20, default 3)
 * @returns Paginated comments with author info, engagement counts, and nested replies
 */
export const listComments = async (
  data: ListCommentsRequest
): Promise<ListCommentsData> => {
  try {
    await ListCommentsSchema.validate(data);

    const { post_uq_id, page = 0, limit = 20, replies_limit = 3 } = data;

    const response = await apiClient.get("/social/posts/comments", {
      params: {
        post_uq_id,
        page,
        limit,
        replies_limit,
      },
    });

    return handleApiResponse<ListCommentsData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch comments",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while fetching comments");
  }
};

/**
 * Soft-delete a comment. Only the comment author or a Kitsa admin may delete.
 * Decrements post.comment_count and, for replies, the parent comment's reply_count.
 *
 * @param data.comment_id - ID of the comment to delete
 * @returns The deleted comment ID and deletion timestamp
 */
export const deleteComment = async (
  data: DeleteCommentRequest
): Promise<DeleteCommentData> => {
  try {
    await DeleteCommentSchema.validate(data);

    const response = await apiClient.post("/social/posts/comments/delete", {
      comment_id: data.comment_id,
    });

    return handleApiResponse<DeleteCommentData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to delete comment",
    });
  } catch (error) {
    handleApiError(error, "An unexpected error occurred while deleting the comment");
  }
};
