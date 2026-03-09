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

export const getSectionComments = async (
  sectionId: number,
  stageId: number,
  trialId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/comments/detail/${sectionId}/${stageId}/${trialId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch my trials comments details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials comments details",
      );
    }
  }
};

export const addComment = async (
  deliverableId: number,
  sectionId: number,
  contentVersionId: number,
  data: any,
) => {
  try {
    await addCommentSchema.validate(data);
    const response = await apbApiClient.post(
      `/my-trials/workflow/comments/add/${deliverableId}/${sectionId}/${contentVersionId}`,
      {
        deliverable_id: deliverableId,
        section_id: sectionId,
        content_version_id: contentVersionId,
        ...data,
      },
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add my trials comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding my trials comment",
      );
    }
  }
};

export const replyComment = async (
  deliverableId: number,
  sectionId: number,
  parentCommentId: number,
  data: any,
) => {
  try {
    await replyCommentSchema.validate(data);
    const response = await apbApiClient.post(
      `/my-trials/workflow/comments/reply/${deliverableId}/${sectionId}/${parentCommentId}`,
      {
        deliverable_id: deliverableId,
        section_id: sectionId,
        parent_comment_id: parentCommentId,
        ...data,
      },
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add my trials comment reply");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding my trials comment reply",
      );
    }
  }
};

export const editComment = async (
  deliverableId: number,
  sectionId: number,
  contentVersionId: number,
  commentId: number,
  data: any,
) => {
  try {
    await editCommentSchema.validate(data);
    const response = await apbApiClient.put(
      `/my-trials/workflow/comments/edit/${deliverableId}/${sectionId}/${contentVersionId}/${commentId}`,
      {
        deliverable_id: deliverableId,
        section_id: sectionId,
        content_version_id: contentVersionId,
        comment_id: commentId,
        ...data,
      },
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit my trials comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing my trials comment",
      );
    }
  }
};

export const deleteComment = async (
  deliverableId: number,
  sectionId: number,
  contentVersionId: number,
  commentId: number,
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/workflow/comments/delete/${deliverableId}/${sectionId}/${contentVersionId}/${commentId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete my trials comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting my trials comment",
      );
    }
  }
};

export const getSectionFeedbacks = async (
  sectionId: number,
  stageId: number,
  trialId: number,
) => {
  try {
    const response = await apbApiClient.get(
      `/my-trials/workflow/feedback/detail/${sectionId}/${stageId}/${trialId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch my trials feedback details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching my trials feedback details",
      );
    }
  }
};

export const updateFeedback = async (
  deliverableId: number,
  sectionId: number,
  feedbackId: number,
  data: any,
) => {
  try {
    await updateFeedbackSchema.validate(data);
    const response = await apbApiClient.patch(
      `/my-trials/workflow/feedback/update/${deliverableId}/${sectionId}/${feedbackId}`,
      data,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit my trials feedback");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while editing my trials feedback",
      );
    }
  }
};

export const deleteFeedback = async (
  deliverableId: number,
  sectionId: number,
  feedbackId: number,
) => {
  try {
    const response = await apbApiClient.delete(
      `/my-trials/workflow/feedback/delete/${deliverableId}/${sectionId}/${feedbackId}`,
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete my trials feedback");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while deleting my trials feedback",
      );
    }
  }
};
