import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Spin from "@/components/ui/Spin";

export const AddBulkTagsModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  availableTags,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tags: string[], siteIds: string[]) => Promise<void>;
  sites: Array<any>;
  availableTags: string[];
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [selectedTags, setSelectedTags] = useState<
    Array<{ value: string; label: string }>
  >([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setSelectedTags([]);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (selectedTags.length === 0) {
        setMessage({
          type: "error",
          text: "Please select at least one tag",
        });
        return;
      }
      await onConfirm(
        selectedTags.map((tag) => tag.value),
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to add bulk tags to sites",
      });
    }
  };

  const isFormValid = selectedTags.length > 0;

  const getSiteDisplayText = () => {
    const siteNames = sites.map((site) => site.kitsa_id).join(", ");
    return ` ${siteNames}`;
  };

  const tagOptions = availableTags.map((tag) => ({
    label: tag,
    value: tag,
  }));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] flex flex-col overflow-visible">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add Bulk Tags</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 flex-1 ">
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

          <div className="">
            <p className="text-sm text-gray-500 mb-4">
              You are about to add bulk tags to{getSiteDisplayText()}.
            </p>

            {/* Tags Selection */}
            <div className="mb-4">
              <CreatableAutocomplete
                options={tagOptions}
                value={selectedTags}
                onChange={(selected: any) => {
                  setSelectedTags(selected || []);
                }}
                placeholder="Type to search or create new tags..."
                isMulti={true}
                className="w-full"
                isClearable={true}
                isSearchable={true}
              />
              {selectedTags.length === 0 && message?.type === "error" && (
                <p className="mt-1 text-sm text-red-600">
                  At least one tag is required
                </p>
              )}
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
            title={"Add Bulk Tags"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
