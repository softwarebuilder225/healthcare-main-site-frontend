import * as Yup from "yup";
import { apbApiClient } from "../client";

const addCommentSchema = Yup.object().shape({
  comment_text: Yup.string().required("Comment is required"),
  comment_type: Yup.string().oneOf(["comment", "feedback"]).required(),
  content_reference: Yup.object()
    .shape({
      start_pos: Yup.number().required(),
      end_pos: Yup.number().required(),
      highlighted_text: Yup.string().required(),
    })
    .optional(),
});

const replyCommentSchema = Yup.object().shape({
  comment_text: Yup.string().required("Reply is required"),
});

const editCommentSchema = Yup.object().shape({
  comment_text: Yup.string().required("Comment is required"),
  content_reference: Yup.object().optional(),
  is_resolved: Yup.boolean().optional(),
  resolution_note: Yup.string().optional(),
  resolved_by: Yup.number().optional(),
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
      throw new Error("Failed to fetch protocol details");
    }

    return responseData?.data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(
        "An unexpected error occurred while fetching protocol details"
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
    const response = await apbApiClient.put(`/protocol/comments/edit`, {
      protocol_id: protocolId,
      section_id: sectionId,
      content_version_id: contentVersionId,
      comment_id: commentId,
      ...data,
    });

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
