import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";

import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";
import { InlineMessage } from "@/components/ui/InlineMessage";

interface EditOrgNameModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  loading: boolean;
  onConfirm: (name: string) => Promise<void>;
}

const EditOrgNameModal: React.FC<EditOrgNameModalProps> = ({
  isOpen,
  onClose,
  currentName,
  loading,
  onConfirm,
}) => {
  const [name, setName] = useState(currentName);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(currentName);
      setMessage(null);
    }
  }, [isOpen, currentName]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!name.trim()) {
      setMessage("Organization name is required");
      return;
    }
    try {
      await onConfirm(name.trim());
    } catch (error: any) {
      setMessage(error?.message || "Failed to update organization name.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Organization Name</h2>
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
            label="Organization Name"
            fullWidth
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (message) setMessage(null);
            }}
            disabled={loading}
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
            title="Update Name"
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

export default EditOrgNameModal;
