import React, { useState } from "react";
import {
  CloseOutlined,
  LoadingOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { SectionComment } from "@/types/protocol-agent";

export interface EditFeedbackModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed (cancel or backdrop click) */
  onClose: () => void;

  /** Handler called when user confirms the action */
  onSave: (feedback: string) => Promise<void>;

  /** Whether the confirm action is loading */
  loading?: boolean;

  comment: SectionComment;
}

export default function EditFeedbackModal({
  isOpen,
  onClose,
  onSave,
  loading = false,
  comment,
}: EditFeedbackModalProps) {
  const [feedback, setFeedback] = useState<string>(comment.comment_text);
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
      tabIndex={-1}
    >
      <div
        className="bg-card rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl transform transition-all duration-200 scale-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-feedback-modal-title"
        aria-describedby="new-feedback-modal-description"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageOutlined className="text-primary text-lg" />
            </div>
            <h2
              id="new-feedback-modal-title"
              className="text-xl font-semibold text-foreground"
            >
              Edit Feedback
            </h2>
          </div>
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-muted-foreground transition-colors p-2 rounded-lg hover:bg-muted"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="px-6 py-6">
          <div className="text-left">
            <div className="mb-4">
              <p
                id="new-feedback-modal-description"
                className="text-muted-foreground text-base leading-relaxed mb-2"
              >
                Provide your insights and suggestions for improvement here.
              </p>
            </div>
            <div className="mb-4">
              <textarea
                id="feedback-textarea"
                rows={4}
                className="w-full p-3 border border-border rounded-lg resize-none text-sm placeholder-muted-foreground focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
                placeholder="Enter your feedback..."
                disabled={loading}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-background border-t border-border">
          <Button
            type="button"
            onClick={handleCancel}
            variant="secondary"
            size="small"
            disabled={loading}
            title={"Cancel"}
          />
          <Button
            type="button"
            onClick={() => onSave(feedback)}
            variant="quaternary"
            startIcon={
              loading ? (
                <LoadingOutlined className="text-sm" />
              ) : (
                <MessageOutlined className="text-sm" />
              )
            }
            size="small"
            disabled={loading}
            title={loading ? "Saving..." : "Save Changes"}
          />
        </div>
      </div>
    </div>
  );
}
