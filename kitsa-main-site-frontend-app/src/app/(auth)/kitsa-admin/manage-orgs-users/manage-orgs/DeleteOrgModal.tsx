import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";

// Delete Confirmation Modal Component for Organizations
export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  organizationName,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  organizationName: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | "info" | ""
  >("");

  // Clear messages when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setMessage("");
      setMessageType("");
    }
  }, [isOpen]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
      if (e.key === "Enter" && !loading) {
        handleConfirm();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, loading, onClose]);

  const handleConfirm = async () => {
    try {
      // Clear any existing messages
      setMessage("");
      setMessageType("");

      // Call the parent's confirm handler
      onConfirm();
    } catch (error) {
      // Handle any immediate errors (though most will be handled by parent)
      console.error("Delete confirmation error:", error);

      let errorMessage =
        "An error occurred while trying to delete the organization.";

      if (error instanceof Error) {
        if (error.message.toLowerCase().includes("network")) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.toLowerCase().includes("permission")) {
          errorMessage =
            "You don't have permission to delete this organization.";
        } else if (error.message) {
          errorMessage = error.message;
        }
      }

      setMessage(errorMessage);
      setMessageType("error");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Organization"
      headerIcon={<Trash2 className="h-5 w-5" />}
      size="md"
      bodyClassName="p-6"
      disableBackdropClose={loading}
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
            title={loading ? "Deleting..." : "Delete Organization"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading}
            className="rounded-full px-6 bg-red-600 hover:bg-red-700 text-white"
          />
        </>
      }
    >
      <div className="space-y-4">
        {message && messageType && (
          <InlineMessage type={messageType} message={message} />
        )}

        <div className="text-center">
          <h3 className="text-lg font-medium text-foreground mb-2">
            Are you sure you want to delete this organization?
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            You are about to delete{" "}
            <span className="font-semibold text-red-600">
              &quot;{organizationName}&quot;
            </span>
            . This action cannot be undone and will permanently remove the
            organization and all associated data from the system.
          </p>
          <div
            className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4"
            role="alert"
          >
            <p className="text-xs text-yellow-800">
              <strong>Warning:</strong> This will also affect all users
              associated with this organization.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
