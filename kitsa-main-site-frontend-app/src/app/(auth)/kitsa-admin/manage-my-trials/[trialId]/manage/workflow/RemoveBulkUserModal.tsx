import React, { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Spin from "@/components/ui/Spin";
import ChipItems from "@/components/ui/ChipItems";
import { InlineMessage } from "@/components/ui/InlineMessage";

type WorkflowAssignee = {
  user_id: number;
  org_id: number;
  name: string;
  org_name?: string;
  email?: string;
};

type WorkflowRow = {
  id: number;
  stageId: number;
  sectionPath: string;
  stage: string;
  assigned: WorkflowAssignee[];
  moduleName: string;
  deliverableName: string;
  sectionName: string;
};

export function RemoveBulkUserModal({
  isOpen,
  onClose,
  onConfirm,
  selectedRows,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (members: { user_id: number; org_id: number }[]) => Promise<void>;
  selectedRows: WorkflowRow[];
  loading: boolean;
}) {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [removedLabels, setRemovedLabels] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRemovedLabels([]);
    }
  }, [isOpen]);

  const { availableLabels, labelToMember } = useMemo(() => {
    const map: Record<string, { user_id: number; org_id: number }> = {};
    // Deduplicate by user_id:org_id, then build display labels that are unique
    const seen = new Set<string>();
    const assignees: WorkflowAssignee[] = [];
    (selectedRows || []).forEach((row) => {
      (row.assigned || []).forEach((a) => {
        const key = `${a.user_id}:${a.org_id}`;
        if (!seen.has(key)) {
          seen.add(key);
          assignees.push(a);
        }
      });
    });

    // Build labels, appending email to disambiguate users with identical names
    const labelCount: Record<string, number> = {};
    assignees.forEach((a) => {
      const base = a.name;
      labelCount[base] = (labelCount[base] || 0) + 1;
    });

    const labelSet = new Set<string>();
    assignees.forEach((a) => {
      // If multiple users share the same display name, show email to distinguish
      const label =
        labelCount[a.name] > 1
          ? a.email
            ? `${a.name} (${a.email})`
            : a.org_name
            ? `${a.name} (${a.org_name})`
            : a.name
          : a.org_name
          ? `${a.name} (${a.org_name})`
          : a.name;
      labelSet.add(label);
      map[label] = { user_id: a.user_id, org_id: a.org_id };
    });

    const labels = Array.from(labelSet).sort((a, b) => a.localeCompare(b));
    return { availableLabels: labels, labelToMember: map };
  }, [selectedRows]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (removedLabels.length === 0) {
        setMessage({ type: "error", text: "Please select at least one user to remove" });
        return;
      }
      const members = removedLabels
        .map((label) => labelToMember[label])
        .filter(Boolean);
      await onConfirm(members);
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove users from stages",
      });
    }
  };

  const shownAvailable = availableLabels.filter((l) => !removedLabels.includes(l));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Remove Users"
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
            title="Remove Users"
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedLabels.length === 0}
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
          You are about to remove users from the selected workflow stages.
        </p>

        <div className="mb-6">
          <h4 className="font-medium text-foreground mb-3">
            Available Users ({shownAvailable.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {shownAvailable.length === 0 ? (
              <p className="text-muted-foreground text-sm">No available users</p>
            ) : (
              <ChipItems
                items={shownAvailable}
                chipColor="sponsor"
                size="medium"
                onChipClick={(label) =>
                  setRemovedLabels((prev) =>
                    prev.includes(label) ? prev : [...prev, label]
                  )
                }
                showCloseIcon={true}
              />
            )}
          </div>
        </div>

        <div className="mb-2">
          <h4 className="font-medium text-foreground mb-3">
            Removed Users ({removedLabels.length})
          </h4>
          <div className="bg-background p-4 rounded-lg min-h-[64px]">
            {removedLabels.length === 0 ? (
              <p className="text-muted-foreground text-sm">No removed users</p>
            ) : (
              <ChipItems
                items={removedLabels}
                chipColor="sponsor"
                size="medium"
                onChipClick={(label) =>
                  setRemovedLabels((prev) => prev.filter((l) => l !== label))
                }
                showCloseIcon={true}
              />
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
