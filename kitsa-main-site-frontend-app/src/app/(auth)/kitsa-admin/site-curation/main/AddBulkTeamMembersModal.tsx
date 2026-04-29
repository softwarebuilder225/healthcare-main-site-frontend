import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import Autocomplete from "@/components/ui/Autocomplete";
import Spin from "@/components/ui/Spin";

export const AddBulkTeamMembersModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  users,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (userIds: number[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  users: Array<{ user_id: number; name: string; email: string; role: string }>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<{ value: number; label: string }>
  >([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setSelectedUsers([]);
    }
  }, [isOpen]);

  const options = useMemo(
    () =>
      (users || []).map((u) => ({
        label: u.name || u.email,
        value: u.user_id,
      })),
    [users]
  );

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (selectedUsers.length === 0) {
        setMessage({ type: "error", text: "Please select at least one user" });
        return;
      }
      await onConfirm(
        selectedUsers.map((u) => u.value),
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to add team members to sites",
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Team Members"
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
            title="Add Team Members"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || selectedUsers.length === 0}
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
        <p className="text-sm text-muted-foreground mb-4">
          You are about to add team members to selected sites.
        </p>
        <div className="mb-4">
          <Autocomplete
            isMulti
            options={options}
            value={selectedUsers}
            onChange={(selected: any) => setSelectedUsers(selected || [])}
            placeholder="Type to search users..."
            className="w-full"
            menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            menuPosition="fixed"
          />
        </div>
      </div>
    </Modal>
  );
};
