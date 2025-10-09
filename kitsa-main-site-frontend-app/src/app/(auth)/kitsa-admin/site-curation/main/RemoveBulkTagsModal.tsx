import React, { useEffect, useMemo, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";

export const RemoveBulkTagsModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tags: string[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const uniqueTags = useMemo(() => {
    const tags = new Set<string>();
    sites?.forEach((s) =>
      (s?.tags || []).forEach((t: string) => t && tags.add(t))
    );
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [sites]);

  const [removedTags, setRemovedTags] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRemovedTags([]);
    }
  }, [isOpen]);

  const availableTags = useMemo(
    () => uniqueTags.filter((t) => !removedTags.includes(t)),
    [uniqueTags, removedTags]
  );

  const handleMoveToRemoved = (tag: string) => {
    setRemovedTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
  };

  const handleMoveToAvailable = (tag: string) => {
    setRemovedTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (removedTags.length === 0) {
        setMessage({
          type: "error",
          text: "Please select at least one tag to remove",
        });
        return;
      }
      await onConfirm(
        removedTags,
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove bulk tags from sites",
      });
    }
  };

  const getSiteDisplayText = () => {
    const siteNames = sites.map((site) => site.kitsa_id).join(", ");
    return ` ${siteNames}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Remove Bulk Tags</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 flex-1 overflow-y-auto">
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

          <div>
            <p className="text-sm text-gray-500 mb-4">
              You are about to remove bulk tags from{getSiteDisplayText()}.
            </p>

            {/* Available Tags */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">
                Available Tags ({availableTags.length})
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {availableTags.length === 0 ? (
                  <p className="text-gray-500 text-sm">No available tags</p>
                ) : (
                  <ChipItems
                    items={availableTags}
                    chipColor="sponsor"
                    size="medium"
                    onChipClick={(item) => handleMoveToRemoved(item)}
                    showCloseIcon={true}
                  />
                )}
              </div>
            </div>

            {/* Removed Tags */}
            <div className="mb-2">
              <h4 className="font-medium text-gray-900 mb-3">
                Removed Tags ({removedTags.length})
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {removedTags.length === 0 ? (
                  <p className="text-gray-500 text-sm">No removed tags</p>
                ) : (
                  <ChipItems
                    items={removedTags}
                    chipColor="sponsor"
                    size="medium"
                    onChipClick={(item) => handleMoveToAvailable(item)}
                    showCloseIcon={true}
                  />
                )}
              </div>
            </div>
          </div>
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
            title={"Remove Bulk Tags"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedTags.length === 0}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
