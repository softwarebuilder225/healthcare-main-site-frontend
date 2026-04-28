import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";

// Delete Organization User Modal
export const DeleteOrgUserModal = ({
  isOpen,
  onClose,
  onConfirm,
  userName,
  userEmail,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  userName: string;
  userEmail: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");

  // Clear message and confirm email when modal opens
  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setConfirmEmail("");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm();
      // If successful, the modal will be closed by the parent component
      // and success message will be shown on the main page
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove user",
      });
    }
  };

  // Check if the entered email matches the user's email
  const isEmailConfirmed =
    confirmEmail.trim().toLowerCase() === userEmail.trim().toLowerCase();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Remove the user from Organization"
      size="md"
      bodyClassName="p-6"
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
            title={loading ? "Removing..." : "Remove User"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isEmailConfirmed}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
          />
        </div>
      }
    >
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
        <h3 className="text-lg font-medium text-foreground mb-2">
          Are you sure you want to remove this user from the organization?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          You are about to remove{" "}
          <span className="font-semibold">"{userEmail}"</span>. This action
          cannot be undone and will remove the user from the organization.
        </p>

        <div className="mb-4">
          <TextField
            label=""
            placeholder="Please confirm the email address of the user to remove"
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>

        {loading && (
          <div className="text-sm text-primary mb-4">
            Removing user from the organization, please wait...
          </div>
        )}
      </div>
    </Modal>
  );
};
