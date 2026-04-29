import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { InlineMessage } from "@/components/ui/InlineMessage";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";
import Spin from "@/components/ui/Spin";

export const AddBulkAffiliatedGroupsModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  availableAffiliatedGroups,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (affiliatedGroups: string[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  availableAffiliatedGroups: string[];
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<
    Array<{ value: string; label: string }>
  >([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setSelectedGroups([]);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (selectedGroups.length === 0) {
        setMessage({
          type: "error",
          text: "Please select at least one affiliated group",
        });
        return;
      }
      await onConfirm(
        selectedGroups.map((g) => g.value),
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to add affiliated groups to sites",
      });
    }
  };

  const isFormValid = selectedGroups.length > 0;

  const getSiteDisplayText = () => {
    const siteNames = sites.map((site) => site.kitsa_id).join(", ");
    return ` ${siteNames}`;
  };

  const groupOptions = (availableAffiliatedGroups || []).map((g) => ({
    label: g,
    value: g,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Affiliated Groups"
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
            title="Add Affiliated Groups"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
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
          You are about to add affiliated groups to{getSiteDisplayText()}.
        </p>

        <div className="mb-4">
          <CreatableAutocomplete
            options={groupOptions}
            value={selectedGroups}
            onChange={(selected: any) => {
              setSelectedGroups(selected || []);
            }}
            placeholder="Type to search or create new affiliated groups..."
            isMulti={true}
            className="w-full"
            isClearable={true}
            isSearchable={true}
            hideCreateLabel={false}
            menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            menuPosition="fixed"
          />
          {selectedGroups.length === 0 && message?.type === "error" && (
            <p className="mt-1 text-sm text-red-600">
              At least one affiliated group is required
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
};
