import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full overflow-hidden max-h-[90vh]">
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

          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Select the parent site to merge into and provide a reason:
            </h3>
          </div>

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

          {loading && (
            <div className="text-sm text-blue-600 mb-4">
              Merging sites, please wait...
            </div>
          )}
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
            title={"Merge Sites"}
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
