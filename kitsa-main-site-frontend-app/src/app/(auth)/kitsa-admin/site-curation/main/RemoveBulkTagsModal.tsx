import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Remove Bulk Tags"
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
            title="Remove Bulk Tags"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedTags.length === 0}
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
          You are about to remove bulk tags from{getSiteDisplayText()}.
        </p>

        {/* Available Tags */}
        <div className="mb-6">
          <h4 className="font-medium text-foreground mb-3">
            Available Tags ({availableTags.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {availableTags.length === 0 ? (
              <p className="text-muted-foreground text-sm">No available tags</p>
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
          <h4 className="font-medium text-foreground mb-3">
            Removed Tags ({removedTags.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {removedTags.length === 0 ? (
              <p className="text-muted-foreground text-sm">No removed tags</p>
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
    </Modal>
  );
};
