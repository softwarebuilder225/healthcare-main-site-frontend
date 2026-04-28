import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

export const DeleteSiteModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  sites: Array<{ kitsaId: string; siteName?: string }>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [reason, setReason] = useState("");

  const isSingleSite = sites.length === 1;
  const isMultipleSites = sites.length > 1;

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setConfirmText("");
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
        text: error?.message || "Failed to delete site(s)",
      });
    }
  };

  const isConfirmTextValid = () => {
    if (isSingleSite) {
      // For single site: must match Kitsa ID exactly (case-insensitive)
      return (
        confirmText.trim().toLowerCase() ===
        sites[0].kitsaId.trim().toLowerCase()
      );
    } else if (isMultipleSites) {
      // For multiple sites: must type "Remove" exactly
      return confirmText.trim() === "Remove";
    }
    return false;
  };

  const isFormValid = isConfirmTextValid() && reason.trim();

  const getConfirmationLabel = () => {
    if (isSingleSite) {
      return "Please confirm the kitsa id of the site to delete";
    } else {
      return 'Please type "Remove" to confirm deletion of multiple sites';
    }
  };

  const getConfirmationPlaceholder = () => {
    if (isSingleSite) {
      return "Please confirm the old kitsa id to delete";
    } else {
      return "Please type Remove to confirm deletion of multiple sites";
    }
  };

  const getSiteDisplayText = () => {
    if (isSingleSite) {
      return `"${sites[0].kitsaId}"`;
    } else {
      const kitsaIds = sites.map((site) => site.kitsaId).join(", ");
      return `"${kitsaIds}"`;
    }
  };

  const getActionText = () => {
    if (isSingleSite) {
      return "delete this site";
    } else {
      return `delete ${sites.length} sites`;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isSingleSite ? "Delete Site" : "Delete Sites"}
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
            title={isSingleSite ? "Delete Site" : "Delete Sites"}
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

        <h3 className="text-lg font-medium text-foreground mb-2">
          Are you sure you want to {getActionText()}?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          You are about to delete {getSiteDisplayText()}. This action cannot be
          undone and will delete the {isSingleSite ? "site " : "sites "}permanently.
        </p>

        {/* Reason Field */}
        <div className="mb-4">
          <TextField
            label="Reason"
            placeholder={
              isSingleSite
                ? "Please provide a reason for deleting this site"
                : "Please provide a reason for deleting these sites"
            }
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

        {/* Confirmation Field */}
        <div className="mb-4">
          <TextField
            label=""
            placeholder={getConfirmationPlaceholder()}
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={loading}
            className="w-full"
            error={!isConfirmTextValid() && confirmText.trim() !== ""}
            helperText={
              !isConfirmTextValid() && confirmText.trim() !== ""
                ? isSingleSite
                  ? "Kitsa ID does not match"
                  : 'Please type "Remove" exactly'
                : ""
            }
          />
        </div>
      </div>
    </Modal>
  );
};
