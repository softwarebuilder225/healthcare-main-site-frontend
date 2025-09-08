import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

export const RenameSiteModal = ({
  isOpen,
  onClose,
  onConfirm,
  siteName,
  kitsaId,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newSiteName: string, reason: string) => Promise<void>;
  siteName: string;
  kitsaId: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmSiteName, setConfirmSiteName] = useState("");
  const [newSiteName, setNewSiteName] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setConfirmSiteName("");
      setNewSiteName("");
      setReason("");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm(newSiteName.trim(), reason.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to rename site",
      });
    }
  };

  const isSiteNameConfirmed =
    confirmSiteName.trim().toLowerCase() === siteName.trim().toLowerCase();
  const isFormValid =
    isSiteNameConfirmed && newSiteName.trim() && reason.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Rename Site</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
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
            <p className="text-sm text-gray-500 mb-4">
              You are about to rename{" "}
              <span className="font-semibold">"{siteName}"</span>.
            </p>

            {/* Reason Field */}
            <div className="mb-4">
              <TextField
                label="Reason"
                placeholder="Please provide the reason for renaming the site"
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

            {/* New Site Name Field */}
            <div className="mb-4">
              <TextField
                label="New Site Name"
                placeholder="Please provide the new name for the site"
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

            {/* Kitsa ID Confirmation Field */}
            <div className="mb-4">
              <TextField
                label=""
                placeholder="Please confirm the old site name to rename"
                value={confirmSiteName}
                onChange={(e) => setConfirmSiteName(e.target.value)}
                disabled={loading}
                className="w-full"
              />
            </div>

            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Renaming site, please wait...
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
            title={"Rename Site"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
