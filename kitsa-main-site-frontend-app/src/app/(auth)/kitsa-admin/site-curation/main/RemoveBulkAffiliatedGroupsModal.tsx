import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";

export const RemoveBulkAffiliatedGroupsModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (affiliatedGroups: string[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const uniqueAffiliatedGroups = useMemo(() => {
    const groups = new Set<string>();
    sites?.forEach((s) =>
      (s?.affiliated_groups || []).forEach((g: string) => g && groups.add(g))
    );
    return Array.from(groups).sort((a, b) => a.localeCompare(b));
  }, [sites]);

  const [removedGroups, setRemovedGroups] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRemovedGroups([]);
    }
  }, [isOpen]);

  const availableGroups = useMemo(
    () => uniqueAffiliatedGroups.filter((g) => !removedGroups.includes(g)),
    [uniqueAffiliatedGroups, removedGroups]
  );

  const handleMoveToRemoved = (group: string) => {
    setRemovedGroups((prev) =>
      prev.includes(group) ? prev : [...prev, group]
    );
  };

  const handleMoveToAvailable = (group: string) => {
    setRemovedGroups((prev) => prev.filter((g) => g !== group));
  };

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (removedGroups.length === 0) {
        setMessage({
          type: "error",
          text: "Please select at least one affiliated group to remove",
        });
        return;
      }
      await onConfirm(
        removedGroups,
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove affiliated groups from sites",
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
      title="Remove Affiliated Groups"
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
            title="Remove Affiliated Groups"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedGroups.length === 0}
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
          You are about to remove affiliated groups from{getSiteDisplayText()}.
        </p>

        {/* Available Groups */}
        <div className="mb-6">
          <h4 className="font-medium text-foreground mb-3">
            Available Affiliated Groups ({availableGroups.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {availableGroups.length === 0 ? (
              <p className="text-muted-foreground text-sm">No available affiliated groups</p>
            ) : (
              <ChipItems
                items={availableGroups}
                chipColor="sponsor"
                size="medium"
                onChipClick={(item) => handleMoveToRemoved(item)}
                showCloseIcon={true}
              />
            )}
          </div>
        </div>

        {/* Removed Groups */}
        <div className="mb-2">
          <h4 className="font-medium text-foreground mb-3">
            Removed Affiliated Groups ({removedGroups.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {removedGroups.length === 0 ? (
              <p className="text-muted-foreground text-sm">No removed affiliated groups</p>
            ) : (
              <ChipItems
                items={removedGroups}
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
