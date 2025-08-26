import React from "react";

import { SectionComment } from "@/types/protocol-agent";
import Button from "../../Button";

interface CommentItemProps {
  comment: SectionComment;
  setReplyToComment: (value: number | null) => void;
  replyToComment: number | null;
  replyText: string;
  setReplyText: (value: string) => void;
  handleReply: (parentCommentId: number) => void;
}

export default function CommentItem({
  comment,
  setReplyToComment,
  replyToComment,
  replyText,
  setReplyText,
  handleReply,
}: CommentItemProps) {
  return (
    <div className="group">
      {/* Main Comment */}
      <div className="flex gap-3">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
          {/* {comment.avatar} */}
          {"WHO?"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-gray-900 text-sm">
              {comment.created_by}
            </span>
            <span className="text-xs text-gray-500">
              {comment.created_at.substring(0, 10)}
            </span>
            <div className="w-2 h-2 bg-green-500 rounded-full ml-auto opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed mb-3">
            {comment.comment_text}
          </p>

          {/* Reply Button */}
          <button
            onClick={() => setReplyToComment(comment.id)}
            className="text-xs text-gray-500 hover:text-blue-600 transition-colors"
          >
            Reply
          </button>

          {/* Reply Input */}
          {replyToComment === comment.id && (
            <div className="mt-3 space-y-3">
              {/* <div className="bg-gray-50 rounded-lg p-3">
                                        <div className="text-xs text-gray-600 mb-2">
                                          Selected text
                                        </div>
                                        <div className="text-sm text-gray-800 italic">
                                          "This protocol outlines the comprehensive
                                          cardiac rehabilitation program for
                                          patients recovering from myocardial
                                          infarction or cardiac surgery."
                                        </div>
                                      </div> */}
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Add your comment..."
                className="w-full h-20 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  title="Cancel"
                  onClick={() => setReplyToComment(null)}
                  className="text-xs px-3 py-1.5"
                />
                <Button
                  variant="primary"
                  title="Comment"
                  onClick={() => handleReply(comment.id)}
                  disabled={!replyText.trim()}
                  className="text-xs px-3 py-1.5"
                />
              </div>
            </div>
          )}

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 space-y-4">
              {comment.replies.map((reply: SectionComment) => (
                <div key={reply.id} className="flex gap-3">
                  <div className="w-7 h-7 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                    {"WHO"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 text-sm">
                        {reply.created_by}
                      </span>
                      <span className="text-xs text-gray-500">
                        {reply.created_at.substring(0, 10)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {reply.comment_text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
