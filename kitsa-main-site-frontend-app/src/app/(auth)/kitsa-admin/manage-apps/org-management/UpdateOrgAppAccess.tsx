"use client";
import React, { useState, useEffect } from "react";
import { PlusOutlined, CloseOutlined } from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import ChipItems from "@/components/ui/ChipItems";
import AppTable from "./AppTable";

interface App {
  id: number;
  app_name: string;
}

interface AccessibleApp {
  id: number;
  app_name: string;
}

interface Organization {
  org_id: number;
  org_uq_id: string;
  org_name: string;
  org_type: string;
  is_active: boolean;
  access_level: string;
  subscription_start: string | null;
  subscription_end: string | null;
  tags: string[];
  notes: string | null;
  accessible_apps: AccessibleApp[];
  org_app_count: number;
}

interface UpdateOrgAppAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: Organization | null;
  allApps: App[];
  onSave: (selectedApps: AccessibleApp[]) => void;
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
  const [selectedApps, setSelectedApps] = useState<AccessibleApp[]>([]);
  const [initialSelectedApps, setInitialSelectedApps] = useState<
    AccessibleApp[]
  >([]);

  useEffect(() => {
    if (isOpen && organization) {
      setSelectedApps(organization.accessible_apps || []);
      setInitialSelectedApps(organization.accessible_apps || []);
    }
  }, [isOpen, organization]);

  const handleAddApp = (app: App) => {
    const newApp: AccessibleApp = {
      id: app.id,
      app_name: app.app_name,
    };

    if (!selectedApps.find((selectedApp) => selectedApp.id === app.id)) {
      setSelectedApps((prev) => [...prev, newApp]);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Manage Organization App Access
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {organization.org_name || `Organization ${organization.org_id}`} •{" "}
              {selectedApps.length} accessible apps
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Organization Info */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization Name
                </label>
                <p className="text-blue-800">
                  {organization.org_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization ID
                </label>
                <p className="text-blue-800">{organization.org_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Type
                </label>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    organization.org_type === "kitsa"
                      ? "bg-orange-100 text-orange-800"
                      : organization.org_type === "company"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {organization.org_type || "Unknown"}
                </span>
              </div>
            </div>
          </div>

          {/* Accessible Apps Section */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">
              Accessible Apps ({selectedApps.length})
            </h4>
            <div className="bg-gray-50 p-4 rounded-lg min-h-[80px]">
              {selectedApps.length === 0 ? (
                <p className="text-gray-500 text-sm">No accessible apps</p>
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
            <h4 className="font-medium text-gray-900 mb-3">
              Available Apps ({allApps.length})
            </h4>
            <AppTable
              apps={allApps}
              selectedApps={selectedApps}
              onAddApp={handleAddApp}
              isAppSelected={isAppSelected}
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <Button title="Cancel" onClick={onClose} variant="primary" />
          <Button
            title="Save Changes"
            onClick={handleSave}
            variant="secondary"
            disabled={isSaving || !isSelectionChanged()}
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default UpdateOrgAppAccessModal;
