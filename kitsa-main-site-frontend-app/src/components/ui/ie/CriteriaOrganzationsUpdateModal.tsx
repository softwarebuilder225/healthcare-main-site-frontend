import React, { useEffect, useState } from "react";

import { Building2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { IESourceItem } from "@/types/ie";
import { AdminOrganization } from "@/types/user";
import { AutocompleteOption } from "@/types/pipelines";
import Autocomplete from "../Autocomplete";

interface CriteriaOrganizationsUpdateModalProps {
  isOpen: boolean;
  loading: boolean;
  sourceItem: IESourceItem;
  organizations: AdminOrganization[];
  onClose: () => void;
  onSave: (
    trial_id: number,
    org_ids: number[],
    force_delete: boolean
  ) => Promise<void>;
}

export default function CriteriaOrganizationsUpdateModal({
  isOpen,
  loading,
  sourceItem,
  organizations,
  onClose,
  onSave,
}: CriteriaOrganizationsUpdateModalProps) {
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info" | "">("");
  const [orgOptions, setOrgOptions] = useState<AutocompleteOption[]>([]);
  const [selectedOrgs, setSelectedOrgs] = useState<AutocompleteOption[]>([]);

  useEffect(() => {
    setSelectedOrgs(
      sourceItem.org_ids && sourceItem.org_ids.length > 0
        ? sourceItem.org_ids.map((item) => ({
            label: item.name,
            value: item.id.toString(),
          }))
        : []
    );
  }, [sourceItem]);

  useEffect(() => {
    const curOrgIds: number[] = selectedOrgs.map((item) => parseInt(item.value));
    setOrgOptions(
      organizations
        .filter((org) => !curOrgIds.includes(org.org_id))
        .map((org) => ({ label: org.name, value: org.org_id.toString() }))
    );
  }, [organizations, selectedOrgs]);

  const renderMessage = () => {
    if (!message) return null;
    const messageClasses = {
      success: "bg-green-50 border-green-200 text-green-800",
      error: "bg-red-50 border-red-200 text-red-800",
      info: "bg-primary/5 border-primary/20 text-kitsa-navy",
      "": "",
    };
    return (
      <div className={`mb-4 p-3 rounded-md border text-sm ${messageClasses[messageType]} relative`}>
        <div className="pr-6">{message}</div>
        <button type="button" onClick={() => { setMessage(""); setMessageType(""); }} className="absolute top-2 right-2 text-current hover:text-muted-foreground rounded-sm" aria-label="Close message">✕</button>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Organizations"
      subtitle="Choose organizations to assign access to this criteria."
      headerIcon={<Building2 className="h-5 w-5" />}
      size="lg"
      disableBackdropClose={loading}
      disableEscapeClose={loading}
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
            className="rounded-full px-6"
          />
          <Button
            title={loading ? "Saving changes" : "Save changes"}
            variant="secondary"
            size="large"
            onClick={() => {
              onSave(
                sourceItem.id,
                selectedOrgs.map((item) => parseInt(item.value)),
                true
              );
            }}
            disabled={loading}
            className="rounded-full px-6"
          />
        </div>
      }
    >
          {renderMessage()}

          {/* Org picker */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-3">
              Please choose the organizations you want to assign to this criteria.
            </p>
            <Autocomplete
              options={orgOptions}
              value={selectedOrgs}
              isMulti
              onChange={setSelectedOrgs}
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
              menuPosition="fixed"
            />
          </div>

          {/* Current organizations */}
          <div>
            <h3 className="text-base font-semibold text-foreground border-b border-border pb-3 mb-3">
              Organizations with access
            </h3>
            <table className="min-w-full divide-y divide-border">
              <thead>
                <tr className="bg-background">
                  <th className="px-4 py-2 text-left text-sm text-foreground font-semibold">ID</th>
                  <th className="px-4 py-2 text-left text-sm text-foreground font-semibold">Name</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {sourceItem.org_ids && sourceItem.org_ids.length > 0 ? (
                  sourceItem.org_ids.map((item, idx) => (
                    <tr key={idx} className="hover:bg-background border-b border-border">
                      <td className="px-4 py-2 text-muted-foreground">{item.id}</td>
                      <td className="px-4 py-2 text-foreground">{item.name}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="px-4 py-3 text-sm text-muted-foreground">
                      No organization has access to this trial.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
    </Modal>
  );
}
