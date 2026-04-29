import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";

export const RemoveBulkSiteGroupsModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (siteTags: string[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const uniqueSiteGroups = useMemo(() => {
    const tags = new Set<string>();
    sites?.forEach((s) =>
      (s?.site_tags || []).forEach((t: string) => t && tags.add(t))
    );
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [sites]);

  const [removedSiteGroups, setRemovedSiteGroups] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRemovedSiteGroups([]);
    }
  }, [isOpen]);

  const availableSiteGroups = useMemo(
    () => uniqueSiteGroups.filter((t) => !removedSiteGroups.includes(t)),
    [uniqueSiteGroups, removedSiteGroups]
  );

  const handleMoveToRemoved = (tag: string) => {
    setRemovedSiteGroups((prev) =>
      prev.includes(tag) ? prev : [...prev, tag]
    );
  };

  const handleMoveToAvailable = (tag: string) => {
    setRemovedSiteGroups((prev) => prev.filter((t) => t !== tag));
  };

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (removedSiteGroups.length === 0) {
        setMessage({
          type: "error",
          text: "Please select at least one site group to remove",
        });
        return;
      }
      await onConfirm(
        removedSiteGroups,
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove site groups from sites",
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
      title="Remove Site Groups"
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
            title="Remove Site Groups"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedSiteGroups.length === 0}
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
          You are about to remove site groups from{getSiteDisplayText()}.
        </p>

        {/* Available Site Groups */}
        <div className="mb-6">
          <h4 className="font-medium text-foreground mb-3">
            Available Site Groups ({availableSiteGroups.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {availableSiteGroups.length === 0 ? (
              <p className="text-muted-foreground text-sm">No available site groups</p>
            ) : (
              <ChipItems
                items={availableSiteGroups}
                chipColor="sponsor"
                size="medium"
                onChipClick={(item) => handleMoveToRemoved(item)}
                showCloseIcon={true}
              />
            )}
          </div>
        </div>

        {/* Removed Site Groups */}
        <div className="mb-2">
          <h4 className="font-medium text-foreground mb-3">
            Removed Site Groups ({removedSiteGroups.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {removedSiteGroups.length === 0 ? (
              <p className="text-muted-foreground text-sm">No removed site groups</p>
            ) : (
              <ChipItems
                items={removedSiteGroups}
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
