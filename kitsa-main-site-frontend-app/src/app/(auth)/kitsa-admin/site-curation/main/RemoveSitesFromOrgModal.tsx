import React, { useEffect, useMemo, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";

type OrgInfo = { org_id: number; org_name: string };

export const RemoveSitesFromOrgModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (orgId: number, siteIds: number[]) => Promise<void>;
  sites: Array<any>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Build unique org list from selected sites' organizations
  const uniqueOrgs: OrgInfo[] = useMemo(() => {
    const map = new Map<number, string>();
    sites?.forEach((s) =>
      (s?.organizations || []).forEach((o: any) => {
        const id = Number(o?.org_id);
        const name = String(o?.org_name || "Organization " + id);
        if (id && !map.has(id)) map.set(id, name);
      })
    );
    return Array.from(map.entries())
      .map(([org_id, org_name]) => ({ org_id, org_name }))
      .sort((a, b) => a.org_name.localeCompare(b.org_name));
  }, [sites]);

  const [removedOrg, setRemovedOrg] = useState<OrgInfo | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setRemovedOrg(null);
    }
  }, [isOpen]);

  const availableOrgs = useMemo(
    () =>
      uniqueOrgs.filter((o) =>
        removedOrg ? o.org_id !== removedOrg.org_id : true
      ),
    [uniqueOrgs, removedOrg]
  );

  const handleMoveToRemoved = (orgName: string, index: number) => {
    // ChipItems passes item (org_name) and index; map back to org
    const org = availableOrgs[index];
    if (!org) return;
    if (removedOrg && removedOrg.org_id !== org.org_id) {
      setMessage({
        type: "error",
        text: "You can select only one organization",
      });
      return;
    }
    setMessage(null);
    setRemovedOrg(org);
  };

  const handleMoveToAvailable = () => {
    setRemovedOrg(null);
  };

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (!removedOrg) {
        setMessage({
          type: "error",
          text: "Please select an organization to remove",
        });
        return;
      }
      await onConfirm(
        removedOrg.org_id,
        sites.map((site) => Number(site.site_id)).filter(Boolean)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to remove sites from organization",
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
          <h2 className="text-xl font-semibold">
            Remove Sites from Organization
          </h2>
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
              You are about to remove selected sites from an organization for
              {getSiteDisplayText()}.
            </p>

            {/* Available Orgs */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">
                Available Organizations ({availableOrgs.length})
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {availableOrgs.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No available organizations
                  </p>
                ) : (
                  <ChipItems
                    items={availableOrgs.map((o) => o.org_name)}
                    chipColor="sponsor"
                    size="medium"
                    onChipClick={(item, index) =>
                      handleMoveToRemoved(String(item), index)
                    }
                    showCloseIcon={true}
                  />
                )}
              </div>
            </div>

            {/* Removed Organization */}
            <div className="mb-2">
              <h4 className="font-medium text-gray-900 mb-3">
                Removed Organization ({removedOrg ? 1 : 0})
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg min-h-[64px]">
                {!removedOrg ? (
                  <p className="text-gray-500 text-sm">
                    No organization selected
                  </p>
                ) : (
                  <ChipItems
                    items={[removedOrg.org_name]}
                    chipColor="sponsor"
                    size="medium"
                    onChipClick={() => handleMoveToAvailable()}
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
            title={"Remove Sites"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !removedOrg}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
