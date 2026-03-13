import * as Yup from "yup";
import { apbApiClient } from "../client";

const addCommentSchema = Yup.object({
  comment_text: Yup.string().required("Comment is required"),
  comment_type: Yup.string().oneOf(["comment", "feedback"]).required(),
  content_reference: Yup.mixed().when(
    "comment_type",
    ([commentType], schema) => {
      if (commentType === "comment") {
        return Yup.object({
          start_pos: Yup.number().required(),
          end_pos: Yup.number().required(),
          highlighted_text: Yup.string().required(),
        }).required("Content reference is required for comments");
      }

      // Allow anything (or null) if it's feedback
      return Yup.mixed().notRequired();
    },
  ),
});

const replyCommentSchema = Yup.object().shape({
  comment_text: Yup.string().required("Reply is required"),
});

const editCommentSchema = Yup.object().shape({
  comment_text: Yup.string().when("is_resolved", ([isResolved], schema) => {
    if (isResolved === undefined) {
      return schema.required("Comment text is required unless resolving");
    } else {
      return schema.notRequired();
    }
  }),
  content_reference: Yup.object().optional(),
  is_resolved: Yup.boolean().optional(),
  resolution_note: Yup.string().optional(),
  resolved_by: Yup.number().optional(),
});

const updateFeedbackSchema = Yup.object().shape({
  comment_text: Yup.string().when("is_resolved", ([isResolved], schema) => {
    if (isResolved === undefined) {
      return schema.required("Comment text is required unless resolving");
    } else {
      return schema.notRequired();
    }
  }),
  is_resolved: Yup.boolean().optional(),
  resolution_note: Yup.string().optional(),
});

/** Comment API is keyed by section_id + stage_id + trial_id (+ association_id for add, deliverable_id only for reply). */

export const getSectionComments = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
  options?: { association_id?: number; include_deleted?: boolean },
) => {
  try {
    const params = new URLSearchParams();
    if (options?.association_id != null)
      params.set("association_id", String(options.association_id));
    if (options?.include_deleted === true)
      params.set("include_deleted", "true");
    const qs = params.toString();
    const url = `/my-trials/workflow/approval/comments/detail/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}${qs ? `?${qs}` : ""}`;
    const response = await apbApiClient.get(url);

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch comments details",
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching comments details",
      );
    }
  }
};

export const addComment = async (data: {
  section_id: number;
  stage_id: number;
  trial_id: number;
  association_id: number;
  comment_text: string;
  comment_type: string;
  content_reference?: Record<string, unknown>;
}) => {
  try {
    await addCommentSchema.validate(data);
    const {
      section_id,
      stage_id,
      trial_id,
      association_id,
      comment_text,
      comment_type,
      content_reference,
    } = data;
    const response = await apbApiClient.post(
      `/my-trials/workflow/approval/comments/add/${section_id}/${stage_id}/${trial_id}/${association_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to add the comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding the comment");
    }
  }
};

export const replyComment = async (data: {
  deliverable_id: number;
  section_id: number;
  stage_id: number;
  parent_comment_id: number;
  comment_text: string;
}) => {
  try {
    await replyCommentSchema.validate(data);
    const {
      deliverable_id,
      section_id,
      stage_id,
      parent_comment_id,
      comment_text,
    } = data;
    const response = await apbApiClient.post(
      `/my-trials/workflow/approval/comments/reply/${deliverable_id}/${section_id}/${stage_id}/${parent_comment_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to add the comment reply",
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding the comment reply",
      );
    }
  }
};

export const editComment = async (data: {
  section_id: number;
  stage_id: number;
  trial_id: number;
  comment_id: number;
  comment_text?: string;
  is_resolved?: boolean;
  resolution_note?: string;
}) => {
  try {
    await editCommentSchema.validate(data);
    const { section_id, stage_id, trial_id, comment_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/workflow/approval/comments/${section_id}/${stage_id}/${trial_id}/${comment_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to edit the comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing the comment");
    }
  }
};

export const deleteComment = async (
  sectionId: number,
  stageId: number,
  trialId: number,
  commentId: number,
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/workflow/approval/comments/${sectionId}/${stageId}/${trialId}/${commentId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to delete the comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting the comment",
      );
    }
  }
};

export const getSectionFeedbacks = async (
  trialId: number,
  moduleId: number,
  deliverableId: number,
  sectionId: number,
  stageId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/approval/feedback/detail/${trialId}/${moduleId}/${deliverableId}/${sectionId}/${stageId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(
        responseData?.message || "Failed to fetch feedback details",
      );
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching feedback details",
      );
    }
  }
};

export const updateFeedback = async (data: {
  section_id: number;
  stage_id: number;
  trial_id: number;
  comment_id: number;
  comment_text?: string;
  is_resolved?: boolean;
  resolution_note?: string;
}) => {
  try {
    await updateFeedbackSchema.validate(data);
    const { section_id, stage_id, trial_id, comment_id } = data;
    const response = await apbApiClient.put(
      `/my-trials/workflow/approval/feedback/${section_id}/${stage_id}/${trial_id}/${comment_id}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to edit feedback");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing feedback");
    }
  }
};

export const deleteFeedback = async (data: {
  section_id: number;
  stage_id: number;
  trial_id: number;
  feedback_id: number;
}) => {
  try {
    const { section_id, stage_id, trial_id, feedback_id } = data;
    const response = await apbApiClient.delete(
      `/my-trials/workflow/approval/feedback/${section_id}/${stage_id}/${trial_id}/${feedback_id}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error(responseData?.message || "Failed to delete feedback");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting feedback");
    }
  }
};
