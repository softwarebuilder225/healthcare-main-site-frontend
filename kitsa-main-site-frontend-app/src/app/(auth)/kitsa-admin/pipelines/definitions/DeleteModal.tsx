import React, { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { PipelineDefinition } from "@/types/pipelines";

// Delete Confirmation Modal Component
export const DeletePipelineConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  definition,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  definition?: PipelineDefinition | null;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Clear message when modal opens
  useEffect(() => {
    if (isOpen) {
      setMessage(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to delete pipeline",
      });
    }
  };

  if (!isOpen || !definition) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Pipeline Definition"
      headerIcon={<Trash2 className="h-5 w-5" />}
      size="md"
      bodyClassName="p-6"
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title={loading ? "Deleting..." : "Delete Pipeline"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading}
            className="rounded-full px-6 bg-red-600 hover:bg-red-700 text-white"
          />
        </>
      }
    >
      {message && (
        <InlineMessage
          type={message.type}
          message={message.text}
          onClose={() => setMessage(null)}
        />
      )}

      <div className="text-center">
        <h3 className="text-lg font-medium text-foreground mb-2">
          Are you sure you want to delete this pipeline definition?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          You are about to delete{" "}
          <span className="font-semibold">"{definition.pipeline_id}"</span>.
          This action cannot be undone and will permanently remove all the
          stages linked to this pipeline from the system.
        </p>
        {loading && (
          <div className="text-sm text-primary mb-4">
            Deleting pipeline, please wait...
          </div>
        )}
      </div>
    </Modal>
  );
};
