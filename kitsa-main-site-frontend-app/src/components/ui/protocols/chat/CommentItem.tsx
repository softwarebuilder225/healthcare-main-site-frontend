import React from "react";
import { CheckOutlined } from "@ant-design/icons";
import { SectionComment } from "@/types/protocol-agent";
import Button from "../../Button";
import CommentReply from "./CommentReply";

interface CommentItemProps {
  comment: SectionComment;
  setReplyToComment: (value: number | null) => void;
  replyToComment: number | null;
  replyText: string;
  setReplyText: (value: string) => void;
  handleReply: (parentCommentId: number) => void;
  saving: boolean;
}

export default function CommentItem({
  comment,
  setReplyToComment,
  replyToComment,
  replyText,
  setReplyText,
  handleReply,
  saving,
}: CommentItemProps) {
  // Generate initials from name
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  return (
    <div className="space-y-4 border border-secondary-100 p-3 rounded-xl">
      {/* Main Comment */}
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
            {getInitials(comment.commenter_name)}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900 text-sm">
                {comment.commenter_name}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(comment.created_at)}
              </span>
            </div>
            {comment.is_resolved && (
              <div className="flex-shrink-0">
                <CheckOutlined className="text-green-500 text-sm" />
              </div>
            )}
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

          {/* Reply Button */}
          <button
            onClick={() => setReplyToComment(comment.id)}
            disabled={saving}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
          >
            Reply
          </button>

          {/* Reply Input */}
          {replyToComment === comment.id && (
            <div className="mt-3">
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
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-11 space-y-4 border-l-2 border-gray-100 pl-4">
          {comment.replies.map((reply: SectionComment) => (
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
    </div>
  );
}
