import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";

export const MergeSitesModal = ({
  isOpen,
  onClose,
  onConfirm,
  siteIds,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  siteIds: number[];
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setReason("");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm(reason.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to merge site",
      });
    }
  };

  const isFormValid = reason.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Merge Sites</h2>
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Are you sure you want to merge these sites ({siteIds.join(", ")})?
            </h3>

            {/* Reason Field */}
            <div className="mb-4">
              <TextField
                label="Reason"
                placeholder="Please provide a reason for merging these sites"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={loading}
                className="w-full"
                required
                error={!reason.trim() && message?.type === "error"}
                helperText={
                  !reason.trim() && message?.type === "error"
                    ? "Reason is required"
                    : ""
                }
              />
            </div>

            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Merging sites, please wait...
              </div>
            )}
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
            title={loading ? "Merging..." : "Merge Sites"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
};
