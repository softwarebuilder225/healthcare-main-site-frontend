import React from "react";
import { SectionComment } from "@/types/protocol-agent";
import { formatRelativeTime } from "@/utils";
import Button from "../../Button";
import ProfileImage from "../../ProfileImage";
import { getInitials } from "@/utils";

interface CommentReplyProps {
  reply: SectionComment;
  setReplyToComment: (value: number | null) => void;
  replyToComment: number | null;
  replyText: string;
  setReplyText: (value: string) => void;
  handleReply: (parentCommentId: number) => void;
  depth?: number;
  saving: boolean;
}

export default function CommentReply({
  reply,
  setReplyToComment,
  replyToComment,
  replyText,
  setReplyText,
  handleReply,
  depth = 1,
  saving,
}: CommentReplyProps) {
  return (
    <div className="space-y-4">
      {/* Reply Content */}
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <div className="w-7 h-7 bg-gray-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
            {reply.commenter_details.profile_photo_thumbnail_url ? (
              <ProfileImage
                src={reply.commenter_details.profile_photo_thumbnail_url}
                alt={reply.commenter_details.name}
                className="w-8 h-8 rounded-full object-cover border"
              />
            ) : (
              getInitials(reply.commenter_details.name)
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-foreground text-sm">
              {reply.commenter_details.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(reply.updated_at)}
            </span>
          </div>

          <p className="text-sm text-foreground leading-relaxed mb-2">
            {reply.comment_text}
          </p>

          {/* Reply Button */}
          <button
            onClick={() => setReplyToComment(reply.id)}
            disabled={saving}
            className="text-xs text-primary hover:text-primary font-medium transition-colors duration-200"
          >
            Reply
          </button>

          {/* Reply Input */}
          {replyToComment === reply.id && (
            <div className="mt-3">
              <div className="space-y-3">
                <textarea
                  value={replyText}
                  readOnly={saving}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Add your reply..."
                  className="w-full h-20 p-3 border border-border rounded-lg resize-none text-sm placeholder-muted-foreground focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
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
                    onClick={() => handleReply(reply.id)}
                    disabled={!replyText.trim() || saving}
                    className="px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nested Replies */}
      {reply.replies && reply.replies.length > 0 && (
        <div className="ml-10 space-y-4 border-l-2 border-border pl-4">
          {reply.replies.map((nestedReply: SectionComment) => (
            <CommentReply
              key={nestedReply.id}
              reply={nestedReply}
              setReplyToComment={setReplyToComment}
              replyToComment={replyToComment}
              replyText={replyText}
              setReplyText={setReplyText}
              handleReply={handleReply}
              depth={depth + 1}
              saving={saving}
            />
          ))}
        </div>
      )}
    </div>
  );
}
