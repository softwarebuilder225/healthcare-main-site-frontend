import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

export const EditSiteNameModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentSiteName,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newSiteName: string) => Promise<void>;
  currentSiteName: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [newSiteName, setNewSiteName] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setNewSiteName(currentSiteName);
    }
  }, [isOpen, currentSiteName]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm(newSiteName.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to update site name",
      });
    }
  };

  const isFormValid =
    newSiteName.trim() && newSiteName.trim() !== currentSiteName;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Site Name</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
          {message && (
            <div className="mb-4">
              <InlineMessage
                type={message.type}
                message={message.text}
                onClose={() => setMessage(null)}
              />
            </div>
          )}

          <div className="text-center">
            {/* Current Site Name Display */}
            <div className="mb-4 p-3 bg-gray-50 rounded border">
              <p className="text-sm text-gray-600 mb-1">Current name:</p>
              <p className="text-sm font-medium text-gray-800">
                {currentSiteName}
              </p>
            </div>

            {/* New Site Name Field */}
            <div className="mb-4">
              <TextField
                label="New Site Name"
                placeholder="Enter new site name"
                value={newSiteName}
                onChange={(e) => setNewSiteName(e.target.value)}
                disabled={loading}
                className="w-full"
                required
                error={!newSiteName.trim() && message?.type === "error"}
                helperText={
                  !newSiteName.trim() && message?.type === "error"
                    ? "New site name is required"
                    : ""
                }
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={"Rename Site"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
