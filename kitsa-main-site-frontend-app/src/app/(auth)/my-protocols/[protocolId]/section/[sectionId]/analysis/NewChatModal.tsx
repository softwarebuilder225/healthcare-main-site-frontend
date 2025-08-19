import React, { ReactNode, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";

export interface NewChatModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed (cancel or backdrop click) */
  onClose: () => void;

  /** Handler called when user confirms the action */
  onCreate: (title: string) => void | Promise<void>;

  /** Whether the confirm action is loading */
  loading?: boolean;
}

export default function NewChatModal({
  isOpen,
  onClose,
  onCreate,
  loading = false,
}: NewChatModalProps) {
  const [title, setTitle] = useState("");

  const handleCreate = async () => {
    try {
      await onCreate(title);
    } catch (error) {
      // Let parent handle error - we just ensure loading state is consistent
      console.error("Confirm action failed:", error);
    }
  };

  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  // Determine button variant classes
  const getConfirmButtonProps = () => {
    const baseProps = {
      // loading,
      disabled: loading,
      onClick: handleCreate,
      className: "px-6 py-2 min-w-[100px]",
    };

    // we can add more variants in the future
    return baseProps;
  };

  return (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4`}
      tabIndex={-1}
    >
      <div
        className={`bg-white rounded-lg max-w-md w-full overflow-hidden shadow-xl`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2
            id="confirm-modal-title"
            className="text-xl font-semibold text-gray-900"
          >
            {title}
          </h2>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            disabled={loading}
            aria-label="Close modal"
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div
            id="confirm-modal-description"
            className="text-gray-700 leading-relaxed"
          >
            Please provide the title
          </div>
          <div>
            <TextField
              id="role"
              type="text"
              value={title}
              required
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t bg-gray-50">
          <Button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="px-6 py-2 min-w-[100px]"
            title={`Cancel`}
          />
          <Button type="button" title={"Start"} {...getConfirmButtonProps()} />
        </div>
      </div>
    </div>
  );
}
