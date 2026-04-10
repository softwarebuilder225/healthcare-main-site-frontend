import apiClient from "@/app/api/client";
import { handleApiResponse, handleApiError } from "@/app/api/util";
import type { PostTemplate } from "@/types/post-template";
import { SYSTEM_TEMPLATES } from "@/constants/system-templates";

// ── Response shapes ─────────────────────────────────────────────────────────

interface TemplateListResponse {
  status: string;
  message: string;
  data: PostTemplate[];
}

interface TemplateDetailResponse {
  status: string;
  message: string;
  data: PostTemplate;
}

interface TemplateDeleteResponse {
  status: string;
  message: string;
  data: { template_uq_id: string; deleted_at: string };
}

// ── Read operations ─────────────────────────────────────────────────────────

/**
 * Fetch all active post templates.
 *
 * Falls back to hardcoded system templates when the backend endpoint is not
 * yet available (404 / network error).
 */
export const listPostTemplates = async (): Promise<PostTemplate[]> => {
  try {
    const response = await apiClient.get("/social/post-templates");
    const result = handleApiResponse<TemplateListResponse>(response, {
      defaultErrorMessage: "Failed to fetch post templates",
    });
    return result.data;
  } catch {
    // Backend endpoint may not exist yet — use hardcoded fallbacks
    return SYSTEM_TEMPLATES;
  }
};

/**
 * Fetch a single template by slug or unique ID.
 *
 * Falls back to the matching system template if the backend is unavailable.
 */
export const getPostTemplate = async (
  slugOrId: string
): Promise<PostTemplate | null> => {
  try {
    const response = await apiClient.get(
      `/social/post-templates/${encodeURIComponent(slugOrId)}`
    );
    const result = handleApiResponse<TemplateDetailResponse>(response, {
      defaultErrorMessage: "Failed to fetch post template",
    });
    return result.data;
  } catch {
    return (
      SYSTEM_TEMPLATES.find(
        (t) => t.slug === slugOrId || t.template_uq_id === slugOrId
      ) ?? null
    );
  }
};

// ── Write operations (admin) ────────────────────────────────────────────────

/**
 * Create a new post template.
 */
export const createPostTemplate = async (
  data: Omit<PostTemplate, "template_uq_id" | "created_at" | "updated_at">
): Promise<{ status: string; message: string; data: PostTemplate }> => {
  try {
    const response = await apiClient.post("/manage/post-templates", data);
    return handleApiResponse<{
      status: string;
      message: string;
      data: PostTemplate;
    }>(response, {
      defaultErrorMessage: "Failed to create post template",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while creating post template"
    );
  }
};

/**
 * Update an existing post template.
 */
export const updatePostTemplate = async (
  templateUqId: string,
  data: Partial<PostTemplate>
): Promise<{ status: string; message: string; data: PostTemplate }> => {
  try {
    const response = await apiClient.put(
      `/manage/post-templates/${encodeURIComponent(templateUqId)}`,
      data
    );
    return handleApiResponse<{
      status: string;
      message: string;
      data: PostTemplate;
    }>(response, {
      defaultErrorMessage: "Failed to update post template",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while updating post template"
    );
  }
};

/**
 * Soft-delete a post template.
 */
export const deletePostTemplate = async (
  templateUqId: string
): Promise<{ status: string; message: string; data: { template_uq_id: string; deleted_at: string } }> => {
  try {
    const response = await apiClient.delete(
      `/manage/post-templates/${encodeURIComponent(templateUqId)}`
    );
    return handleApiResponse<TemplateDeleteResponse>(response, {
      defaultErrorMessage: "Failed to delete post template",
    });
  } catch (error) {
    handleApiError(
      error,
      "An unexpected error occurred while deleting post template"
    );
  }
};
