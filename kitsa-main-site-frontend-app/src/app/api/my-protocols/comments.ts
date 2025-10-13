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
    }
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

export const getComments = async (
  protocolId: number,
  sectionId: number,
  contentVersionId: number
) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/comments/detail/${protocolId}/${sectionId}/${contentVersionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocol comments details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol comments details"
      );
    }
  }
};

export const addComment = async (
  protocolId: number,
  sectionId: number,
  contentVersionId: number,
  data: any
) => {
  try {
    await addCommentSchema.validate(data);
    const response = await apbApiClient.post(
      `/protocol/comments/add/${protocolId}/${sectionId}/${contentVersionId}`,
      {
        protocol_id: protocolId,
        section_id: sectionId,
        content_version_id: contentVersionId,
        ...data,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while adding comment");
    }
  }
};

export const replyComment = async (
  protocolId: number,
  sectionId: number,
  parentCommentId: number,
  data: any
) => {
  try {
    await replyCommentSchema.validate(data);
    const response = await apbApiClient.post(
      `/protocol/comments/reply/${protocolId}/${sectionId}/${parentCommentId}`,
      {
        protocol_id: protocolId,
        section_id: sectionId,
        parent_comment_id: parentCommentId,
        ...data,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to add comment reply");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while adding comment reply"
      );
    }
  }
};

export const editComment = async (
  protocolId: number,
  sectionId: number,
  contentVersionId: number,
  commentId: number,
  data: any
) => {
  try {
    await editCommentSchema.validate(data);
    const response = await apbApiClient.put(
      `/protocol/comments/edit/${protocolId}/${sectionId}/${contentVersionId}/${commentId}`,
      {
        protocol_id: protocolId,
        section_id: sectionId,
        content_version_id: contentVersionId,
        comment_id: commentId,
        ...data,
      }
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while editing comment");
    }
  }
};

export const deleteComment = async (
  protocolId: number,
  sectionId: number,
  contentVersionId: number,
  commentId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/protocol/comments/delete/${protocolId}/${sectionId}/${contentVersionId}/${commentId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete comment");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error("An unexpected error occurred while deleting comment");
    }
  }
};

export const getFeedbacks = async (protocolId: number, sectionId: number) => {
  try {
    const response = await apbApiClient.get(
      `/protocol/feedback/detail/${protocolId}/${sectionId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to fetch protocol feedback details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol feedback details"
      );
    }
  }
};

export const updateFeedback = async (
  protocolId: number,
  sectionId: number,
  feedbackId: number,
  data: any
) => {
  try {
    await updateFeedbackSchema.validate(data);
    const response = await apbApiClient.patch(
      `/protocol/feedback/update/${protocolId}/${sectionId}/${feedbackId}`,
      data
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to edit feedback");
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

export const deleteFeedback = async (
  protocolId: number,
  sectionId: number,
  feedbackId: number
) => {
  try {
    const response = await apbApiClient.delete(
      `/protocol/feedback/delete/${protocolId}/${sectionId}/${feedbackId}`
    );

    const responseData = response.data;

    if (responseData?.status === "error") {
      throw new Error("Failed to delete feedback");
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
