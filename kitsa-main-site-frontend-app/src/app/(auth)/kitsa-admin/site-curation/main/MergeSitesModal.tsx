import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import MergeSitesTable from "./MergeSitesTable";
import Spin from "@/components/ui/Spin";

export const MergeSitesModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (parentSiteId: number, reason: string) => Promise<void>;
  sites: any[];
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [selectedParentSiteId, setSelectedParentSiteId] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setReason("");
      setSelectedParentSiteId(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!selectedParentSiteId || !sites.length) return;

    setMessage(null);
    const selectedChildSiteIds = sites
      .filter((site) => site.site_id !== selectedParentSiteId)
      .map((site) => site.site_id);
    try {
      await onConfirm(selectedParentSiteId, reason.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to merge sites",
      });
    }
  };

  const isFormValid = reason.trim() && selectedParentSiteId !== null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Merge Sites"
      size="3xl"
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
            title="Merge Sites"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      }
    >
      <div className="p-6">
        {message && (
          <div className="mb-4">
            <InlineMessage
              type={message.type}
              message={message.text}
              onClose={() => setMessage(null)}
            />
          </div>
        )}

        <h3 className="text-lg font-medium text-foreground mb-4">
          Select the parent site to merge into and provide a reason:
        </h3>

        {/* Sites Table */}
        <div className="mb-6">
          <MergeSitesTable
            sites={sites}
            selectedSiteId={selectedParentSiteId}
            onSiteSelect={setSelectedParentSiteId}
          />
        </div>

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
      </div>
    </Modal>
  );
};
