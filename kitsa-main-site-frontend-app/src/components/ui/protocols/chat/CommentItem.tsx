import React, { useState } from "react";
import {
  CheckOutlined,
  DeleteOutlined,
  DownOutlined,
  RightOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { SectionComment } from "@/types/protocol-agent";
import { formatDate } from "@/utils/datetime";
import Button from "../../Button";
import CommentReply from "./CommentReply";
import ConfirmModal from "../../ConfirmModal";
import ProfileImage from "../../ProfileImage";
import { getInitials } from "@/utils";

interface CommentItemProps {
  comment: SectionComment;
  setReplyToComment: (value: number | null) => void;
  replyToComment: number | null;
  replyText: string;
  setReplyText: (value: string) => void;
  handleReply: (parentCommentId: number) => void;
  saving: boolean;
  selectedCommentId?: number | null;
  currentUser: any;
  onSelectComment: (item: SectionComment) => void;
  onDeleteComment: (
    content_version_id: number,
    comment_id: number
  ) => Promise<void>;
  onResolveComment: (
    content_version_id: number,
    commentId: number
  ) => Promise<void>;
  onUnresolveComment: (
    content_version_id: number,
    comment_id: number
  ) => Promise<void>;
}

export default function CommentItem({
  comment,
  setReplyToComment,
  replyToComment,
  replyText,
  setReplyText,
  handleReply,
  saving,
  selectedCommentId,
  onSelectComment,
  onDeleteComment,
  onResolveComment,
  onUnresolveComment,
  currentUser,
}: CommentItemProps) {
  // Collapse state - collapsed by default unless selected
  const [isExpanded, setIsExpanded] = useState(
    selectedCommentId === comment.id
  );

  const hasReplies = comment.replies && comment.replies.length > 0;
  const isSelected = selectedCommentId === comment.id;
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleCommentClick = () => {
    onSelectComment(comment);
  };

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleDelete = async () => {
    await onDeleteComment(comment.content_version_id, comment.id);
    setShowDeleteModal(false);
  };

  const handleResolve = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (comment.is_resolved) {
      onUnresolveComment(comment.content_version_id, comment.id);
    } else if (!comment.is_resolved) {
      onResolveComment(comment.content_version_id, comment.id);
    }
  };

  return (
    <div
      className={`space-y-4 p-3 rounded-xl transition-all duration-200 cursor-pointer ${
        isSelected
          ? "border-2 border-blue-500 bg-blue-50 shadow-md"
          : "border border-secondary-100 hover:border-gray-300 hover:shadow-sm"
      }`}
      onClick={handleCommentClick}
    >
      {/* Main Comment */}
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
            {comment.commenter_details.profile_photo_thumbnail_url ? (
              <ProfileImage
                src={comment.commenter_details.profile_photo_thumbnail_url}
                alt={comment.commenter_details.name}
                className="w-8 h-8 rounded-full object-cover border"
              />
            ) : (
              getInitials(comment.commenter_details.name)
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900 text-sm">
                {comment.commenter_details.name}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(comment.created_at)}
              </span>
              {comment.is_resolved && (
                <div className="flex items-center gap-1">
                  <CheckOutlined className="text-green-500 text-xs" />
                  <span className="text-xs text-green-600 font-medium">
                    Resolved
                  </span>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1">
              {/* Resolve/Unresolve button */}
              <button
                onClick={handleResolve}
                disabled={saving}
                className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                  comment.is_resolved ? "text-green-600" : "text-gray-500"
                }`}
                title={
                  comment.is_resolved
                    ? "Mark as unresolved"
                    : "Mark as resolved"
                }
              >
                {comment.is_resolved ? (
                  <ExclamationCircleOutlined className="text-sm" />
                ) : (
                  <CheckOutlined className="text-sm" />
                )}
              </button>

              {/* Delete button */}
              {currentUser.id &&
                comment.commenter_id === parseInt(currentUser.id) && (
                  <button
                    onClick={() => {
                      setShowDeleteModal(true);
                    }}
                    disabled={saving}
                    className="p-1 rounded hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                    title="Delete comment"
                  >
                    <DeleteOutlined className="text-sm" />
                  </button>
                )}
            </div>
          </div>

          {/* Selected Text - if comment has selected text metadata */}
          {comment.anchor_data?.highlighted_text && (
            <div className="mb-2 p-2 bg-gray-50 border-l-2 border-gray-300 rounded text-xs text-gray-600 italic">
              "{comment.anchor_data.highlighted_text}"
            </div>
          )}

          <p className="text-sm text-gray-700 leading-relaxed mb-2">
            {comment.comment_text}
          </p>

          {/* Reply count and toggle */}
          {hasReplies && (
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={handleToggleExpand}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200 flex items-center gap-1"
              >
                {isExpanded ? (
                  <>
                    <DownOutlined className="text-xs" />
                    Hide {comment.replies!.length}{" "}
                    {comment.replies!.length === 1 ? "reply" : "replies"}
                  </>
                ) : (
                  <>
                    <RightOutlined className="text-xs" />
                    Show {comment.replies!.length}{" "}
                    {comment.replies!.length === 1 ? "reply" : "replies"}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Reply Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setReplyToComment(comment.id);
            }}
            disabled={saving}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
          >
            Reply
          </button>

          {/* Reply Input */}
          {replyToComment === comment.id && (
            <div className="mt-3" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-3">
                <textarea
                  value={replyText}
                  readOnly={saving}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Add your reply..."
                  className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="secondary"
                    title="Cancel"
                    onClick={() => setReplyToComment(null)}
                    disabled={saving}
                    className="px-3 py-1.5 text-xs"
                  />
                  <Button
                    variant="primary"
                    title="Reply"
                    onClick={() => handleReply(comment.id)}
                    disabled={!replyText.trim() || saving}
                    className="px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Replies Section - threaded conversation style */}
      {hasReplies && isExpanded && (
        <div className="ml-11 space-y-4 border-l-2 border-gray-100 pl-4">
          {comment.replies!.map((reply: SectionComment) => (
            <CommentReply
              key={reply.id}
              reply={reply}
              setReplyToComment={setReplyToComment}
              replyToComment={replyToComment}
              replyText={replyText}
              setReplyText={setReplyText}
              handleReply={handleReply}
              saving={saving}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        confirmLoadingStartIcon={<LoadingOutlined />}
        title="Confirm to delete comment"
        description={
          <>
            <h4>Are you sure to delete the comment?</h4>
            <strong>{comment.comment_text}</strong>
          </>
        }
        loading={saving}
        onConfirm={handleDelete}
      />
    </div>
  );
}
