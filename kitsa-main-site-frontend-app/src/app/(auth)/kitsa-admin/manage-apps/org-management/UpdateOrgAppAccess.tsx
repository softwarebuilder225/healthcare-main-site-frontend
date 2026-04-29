"use client";
import React, { useState, useEffect } from "react";
import { ShieldCheck } from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import ChipItems from "@/components/ui/ChipItems";
import AppTable from "./AppTable";

interface App {
  id: number;
  app_name: string;
  app_uq_name_id: string;
  is_active: boolean;
  access_level: string;
  subscription_start: string;
  subscription_end: string;
  tags: string[];
  notes: string;
}

interface Organization {
  org_id: number;
  org_uq_id: string;
  org_name: string;
  org_type: string;
  apps: App[];
  org_app_count: number;
}

interface UpdateOrgAppAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: Organization | null;
  allApps: App[];
  onSave: (selectedApps: App[]) => void;
  isSaving: boolean;
}

const UpdateOrgAppAccessModal: React.FC<UpdateOrgAppAccessModalProps> = ({
  isOpen,
  onClose,
  organization,
  allApps,
  onSave,
  isSaving,
}) => {
  const [selectedApps, setSelectedApps] = useState<App[]>([]);
  const [initialSelectedApps, setInitialSelectedApps] = useState<App[]>([]);

  useEffect(() => {
    if (isOpen && organization) {
      setSelectedApps(organization.apps || []);
      setInitialSelectedApps(organization.apps || []);
    }
  }, [isOpen, organization]);

  const handleAddApp = (app: App) => {
    if (!selectedApps.find((selectedApp) => selectedApp.id === app.id)) {
      setSelectedApps((prev) => [...prev, app]);
    }
  };

  const handleRemoveApp = (appId: number) => {
    setSelectedApps((prev) => prev.filter((app) => app.id !== appId));
  };

  const handleSave = () => {
    onSave(selectedApps);
  };

  const isSelectionChanged = () => {
    if (initialSelectedApps.length !== selectedApps.length) return true;
    const initialIds = initialSelectedApps.map((app) => app.id).sort();
    const selectedIds = selectedApps.map((app) => app.id).sort();
    return initialIds.some((id, idx) => id !== selectedIds[idx]);
  };

  const isAppSelected = (appId: number) => {
    return selectedApps.some((app) => app.id === appId);
  };

  if (!isOpen || !organization) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Organization App Access"
      headerIcon={<ShieldCheck className="h-5 w-5" />}
      size="2xl"
      bodyClassName="p-6"
      footer={
        <>
          <Button title="Cancel" onClick={onClose} variant="tertiary" className="rounded-full px-6" />
          <Button
            title="Save Changes"
            onClick={handleSave}
            variant="secondary"
            disabled={isSaving || !isSelectionChanged()}
            className="rounded-full px-6"
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </>
      }
    >
      <div className="space-y-6">
        {/* Organization Info */}
        <div className="bg-primary/5 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Organization Name
              </label>
              <p className="text-kitsa-navy">
                {organization.org_name || "N/A"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Organization ID
              </label>
              <p className="text-kitsa-navy">{organization.org_id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Type
              </label>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  organization.org_type === "kitsa"
                    ? "bg-orange-100 text-orange-800"
                    : organization.org_type === "company"
                    ? "bg-primary/10 text-kitsa-navy"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {organization.org_type || "Unknown"}
              </span>
            </div>
          </div>
        </div>

        {/* Accessible Apps Section */}
        <div>
          <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
            Accessible Apps ({selectedApps.length})
          </h3>
          <div className="bg-background p-4 rounded-lg min-h-[80px]">
            {selectedApps.length === 0 ? (
              <p className="text-muted-foreground text-sm">No accessible apps</p>
            ) : (
              <ChipItems
                items={selectedApps.map((app) => app.app_name)}
                chipColor="sponsor"
                size="medium"
                onChipClick={(item, index) => {
                  const appToRemove = selectedApps[index];
                  if (appToRemove) {
                    handleRemoveApp(appToRemove.id);
                  }
                }}
                showCloseIcon={true}
              />
            )}
          </div>
        </div>

        {/* Available Apps Table */}
        <div>
          <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">
            Available Apps ({allApps.length})
          </h3>
          <AppTable
            apps={allApps}
            selectedApps={selectedApps}
            onAddApp={handleAddApp}
            isAppSelected={isAppSelected}
          />
        </div>
      </div>
    </Modal>
  );
};

export default UpdateOrgAppAccessModal;
