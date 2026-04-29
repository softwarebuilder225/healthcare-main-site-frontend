import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Rename Site"
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title="Rename Site"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6 text-center">
        {message && (
          <div className="mb-4">
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          </div>
        )}

        <p className="text-sm text-muted-foreground mb-4">
          You are about to rename <span className="font-semibold">"{siteName}"</span>.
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

        {/* Site Name Confirmation Field */}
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
      </div>
    </Modal>
  );
};
