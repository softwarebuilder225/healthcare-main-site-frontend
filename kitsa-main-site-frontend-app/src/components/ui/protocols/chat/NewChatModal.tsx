import React from "react";
import {
  CloseOutlined,
  LoadingOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";

export interface NewChatModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed (cancel or backdrop click) */
  onClose: () => void;

  /** Handler called when user confirms the action */
  onCreate: () => void | Promise<void>;

  /** Whether the confirm action is loading */
  loading?: boolean;
}

export default function NewChatModal({
  isOpen,
  onClose,
  onCreate,
  loading = false,
}: NewChatModalProps) {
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
        className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl transform transition-all duration-200 scale-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-chat-modal-title"
        aria-describedby="new-chat-modal-description"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <MessageOutlined className="text-blue-600 text-lg" />
            </div>
            <h2
              id="new-chat-modal-title"
              className="text-xl font-semibold text-gray-900"
            >
              Start New Conversation
            </h2>
          </div>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="px-6 py-6">
          <div className="text-center">
            <div className="mb-4">
              <p
                id="new-chat-modal-description"
                className="text-gray-600 text-base leading-relaxed mb-2"
              >
                Ready to start a new conversation? This will create a fresh chat
                session where you can explore new topics and ideas.
              </p>
              <p className="text-sm text-gray-500">
                Your current conversation will remain accessible in the chat
                history.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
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
            onClick={onCreate}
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
            title={loading ? "Creating..." : "Start New Chat"}
          />
        </div>
      </div>
    </div>
  );
}
