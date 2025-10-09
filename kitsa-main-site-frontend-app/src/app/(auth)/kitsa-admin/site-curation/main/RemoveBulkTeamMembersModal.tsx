import React, { useEffect, useMemo, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";

export const RemoveBulkTeamMembersModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (userIds: number[], kitsaIds: string[]) => Promise<void>;
  sites: Array<any>;
  loading: boolean;
}) => {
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

  // Build unique list of team members from selected sites
  const { availableLabels, labelToId } = useMemo(() => {
    const labelToIdLocal: Record<string, number> = {};
    const labelSet = new Set<string>();
    (sites || []).forEach((s) => {
      (s?.team_members || []).forEach((tm: any) => {
        const id = tm?.user_id;
        const name = tm?.user_name || tm?.name || "";
        const email = tm?.user_email || tm?.email || "";
        const label = email ? `${name || email} (${email})` : name;
        if (id && label && !labelSet.has(label)) {
          labelSet.add(label);
          labelToIdLocal[label] = id;
        }
      });
    });
    const labels = Array.from(labelSet).sort((a, b) => a.localeCompare(b));
    return { availableLabels: labels, labelToId: labelToIdLocal };
  }, [sites]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (removedLabels.length === 0) {
        setMessage({ type: "error", text: "Please select at least one user" });
        return;
      }
      const userIds = removedLabels
        .map((label) => labelToId[label])
        .filter(Boolean);
      await onConfirm(
        userIds,
        sites.map((site) => site.kitsa_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove team members from sites",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] flex flex-col overflow-visible">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Remove Team Members</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>
        <div className="p-6 flex-1 ">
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
              You are about to remove team members from selected sites.
            </p>

            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">
                Available Team Members (
                {
                  availableLabels.filter((l) => !removedLabels.includes(l))
                    .length
                }
                )
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {availableLabels.filter((l) => !removedLabels.includes(l))
                  .length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No available team members
                  </p>
                ) : (
                  <ChipItems
                    items={availableLabels.filter(
                      (l) => !removedLabels.includes(l)
                    )}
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
              <h4 className="font-medium text-gray-900 mb-3">
                Removed Team Members ({removedLabels.length})
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {removedLabels.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No removed team members
                  </p>
                ) : (
                  <ChipItems
                    items={removedLabels}
                    chipColor="sponsor"
                    size="medium"
                    onChipClick={(label) =>
                      setRemovedLabels((prev) =>
                        prev.filter((l) => l !== label)
                      )
                    }
                    showCloseIcon={true}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={"Remove Team Members"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || removedLabels.length === 0}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
