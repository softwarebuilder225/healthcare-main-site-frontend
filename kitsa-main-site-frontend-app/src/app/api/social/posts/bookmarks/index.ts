import * as Yup from "yup";
import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";

interface BookmarkCreateRequest {
  post_uq_id: string;
  collection?: string | null;
}

export interface BookmarkCreateData {
  bookmark_id: number;
  post_uq_id: string;
  collection: string | null;
}

export const createBookmark = async (
  data: BookmarkCreateRequest
): Promise<BookmarkCreateData> => {
  try {
    const { post_uq_id } = data;
    const response = await apiClient.post(
      `/social/posts/${post_uq_id}/bookmarks`,
      data
    );
    return handleApiResponse<BookmarkCreateData>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to create bookmark.",
    });
  } catch (error) {
    return handleApiError(
      error,
      "An unexpected error occurred while creating the bookmark."
    );
  }
};

export const listBookmarks = async (): Promise<BookmarkCreateData[]> => {
  try {
    const response = await apiClient.get(`/social/posts/bookmarks`);
    return handleApiResponse<BookmarkCreateData[]>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to fetch bookmarks.",
    });
  } catch (error) {
    return handleApiError(
      error,
      "An unexpected error occurred while fetching bookmarks."
    );
  }
};

export const deleteBookmark = async (postUqID: string): Promise<void> => {
  try {
    const response = await apiClient.delete(
      `/social/posts/${postUqID}/bookmarks`
    );
    return handleApiResponse<void>(response, {
      errorStatus: "error",
      defaultErrorMessage: "Failed to delete bookmark.",
    });
  } catch (error) {
    return handleApiError(
      error,
      "An unexpected error occurred while deleting the bookmark."
    );
  }
};
