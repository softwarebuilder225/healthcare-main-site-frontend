import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

interface EditOrgProfileIdModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfileId: string;
  loading: boolean;
  onConfirm: (profileId: string) => Promise<void>;
}

const EditOrgProfileIdModal: React.FC<EditOrgProfileIdModalProps> = ({
  isOpen,
  onClose,
  currentProfileId,
  loading,
  onConfirm,
}) => {
  const [profileId, setProfileId] = useState(currentProfileId);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setProfileId(currentProfileId);
      setMessage(null);
    }
  }, [isOpen, currentProfileId]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!profileId.trim()) {
      setMessage("Profile ID is required");
      return;
    }
    try {
      await onConfirm(profileId.trim());
    } catch (error: any) {
      setMessage(error?.message || "Failed to update profile ID.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Profile ID</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <Icon icon="tabler:x" className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {message && (
            <InlineMessage
              type="error"
              message={message}
              onClose={() => setMessage(null)}
            />
          )}
          <TextField
            label="Profile ID"
            fullWidth
            value={profileId}
            onChange={(e) => {
              setProfileId(e.target.value);
              if (message) setMessage(null);
            }}
            disabled={loading}
            placeholder="Enter profile ID"
          />
        </div>
        <div className="flex justify-end gap-3 p-4 border-t">
          <Button
            title="Cancel"
            variant="tertiary"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title="Update Profile ID"
            variant="secondary"
            onClick={handleSave}
            disabled={loading}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default EditOrgProfileIdModal;
