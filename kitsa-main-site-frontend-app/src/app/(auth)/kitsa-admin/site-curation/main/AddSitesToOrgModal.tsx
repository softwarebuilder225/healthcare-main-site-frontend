import React, { useState, useEffect } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import Spin from "@/components/ui/Spin";

export const AddSitesToOrgModal = ({
  isOpen,
  onClose,
  onConfirm,
  sites,
  allOrgs,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (orgId: number, siteIds: number[]) => Promise<void>;
  sites: Array<any>;
  allOrgs: Array<{ id: number; name: string }>;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setConfirmText("");
      setSelectedOrgId(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      if (!selectedOrgId) {
        setMessage({
          type: "error",
          text: "Please select an organization",
        });
        return;
      }
      await onConfirm(
        selectedOrgId,
        sites.map((site) => site.site_id)
      );
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to add sites to organization",
      });
    }
  };

  const isConfirmTextValid = () => {
    return confirmText.trim() === "Confirm";
  };

  const isFormValid = isConfirmTextValid() && selectedOrgId !== null;

  const getSiteDisplayText = () => {
    const siteNames = sites.map((site) => site.kitsa_id).join(", ");
    return `"${siteNames}"`;
  };

  const orgOptions = allOrgs.map((org) => ({
    label: org.name,
    value: org.id,
  }));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Add Sites to Organization</h2>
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

          <div className="text-center">
            <p className="text-sm text-gray-500 mb-4">
              You are about to add sites {getSiteDisplayText()} to the
              organization.
            </p>

            {/* Organization Selection */}
            <div className="mb-4">
              <Select
                options={orgOptions}
                value={
                  orgOptions.find((opt) => opt.value === selectedOrgId) || null
                }
                onChange={(selected: any) => {
                  setSelectedOrgId(
                    selected &&
                      typeof selected === "object" &&
                      "value" in selected
                      ? selected.value
                      : null
                  );
                }}
                placeholder="Select an organization"
                isDisabled={loading}
                className="w-full"
                isClearable={false}
                menuPortalTarget={document.body}
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                }}
              />
              {!selectedOrgId && message?.type === "error" && (
                <p className="mt-1 text-sm text-red-600">
                  Organization is required
                </p>
              )}
            </div>

            {/* Confirmation Field */}
            <div className="mb-4">
              <TextField
                label=""
                placeholder="Please type Confirm to add sites to the organization"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={loading}
                className="w-full"
                error={!isConfirmTextValid() && confirmText.trim() !== ""}
                helperText={
                  !isConfirmTextValid() && confirmText.trim() !== ""
                    ? 'Please type "Confirm" exactly'
                    : ""
                }
              />
            </div>

            {loading && (
              <div className="text-sm text-blue-600 mb-4">
                Adding sites to organization, please wait...
              </div>
            )}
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
            title={"Add Sites"}
            variant="tertiary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
