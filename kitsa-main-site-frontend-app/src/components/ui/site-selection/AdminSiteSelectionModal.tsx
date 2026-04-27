import React, { useEffect, useState } from "react";

import { AutocompleteOption } from "@/types/pipelines";

import {
  AdminSiteSelection,
  AdminSiteSelectionForm,
} from "@/types/site-selection";
import Autocomplete from "../Autocomplete";
import Modal from "../Modal";
import Button from "../Button";

interface AdminSiteSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  orgOptions: AutocompleteOption[];
  site: AdminSiteSelection | null;
  onSave: (data: AdminSiteSelectionForm & { id?: number }) => Promise<void>;
  mode: "add" | "edit";
}

const AdminSiteSelectionModal: React.FC<AdminSiteSelectionModalProps> = ({
  isOpen,
  onClose,
  orgOptions,
  site,
  onSave,
  mode,
}) => {
  const getInitialFormData = (
    nextMode: "add" | "edit",
    nextSite: AdminSiteSelection | null
  ): AdminSiteSelectionForm => {
    if (nextMode === "add" || !nextSite) {
      return {
        org_id: 0,
        trial_id: "",
        version_name: "",
        status: "in_progress",
      };
    }

    return {
      org_id: nextSite.org_id ?? 0,
      trial_id: nextSite.trial_id ?? "",
      version_name: nextSite.version_name ?? "",
      status: nextSite.status ?? "in_progress",
    };
  };

  const [formData, setFormData] = useState<AdminSiteSelectionForm>(() =>
    getInitialFormData(mode, site)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<AutocompleteOption | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setSaving(false);

    const nextFormData = getInitialFormData(mode, site);
    setFormData(nextFormData);

    if (mode === "edit" && site && orgOptions.length > 0) {
      const found = orgOptions.find(
        (item) => parseInt(String(item.value), 10) === site.org_id
      );
      setSelectedOrg(found ?? null);
    } else {
      setSelectedOrg(null);
    }
  }, [isOpen, mode, site, orgOptions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const dataToSave =
        mode === "edit" && site ? { ...formData, id: site.id } : formData;
      await onSave(dataToSave);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save site selection");
    } finally {
      setSaving(false);
    }
  };

  const formId = "admin-site-selection-form";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "edit" ? "Edit Site Selection" : "Create New Site Selection"}
      size="lg"
      disableBackdropClose
      disableEscapeClose
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            type="button"
            onClick={onClose}
            disabled={saving}
          />
          <Button
            title={saving ? "Saving..." : "Save"}
            variant="secondary"
            type="submit"
            form={formId}
            disabled={saving}
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        <form id={formId} onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Organization *
              </label>

              <Autocomplete
                options={orgOptions}
                value={selectedOrg}
                onChange={(newValue) => {
                  if (!newValue) {
                    setSelectedOrg(null);
                    setFormData((prev) => ({ ...prev, org_id: 0 }));
                    return;
                  }

                  setSelectedOrg(newValue);
                  const orgId = parseInt(String(newValue.value), 10);
                  setFormData((prev) => ({
                    ...prev,
                    org_id: Number.isFinite(orgId) ? orgId : 0,
                  }));
                }}
                menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                menuPosition="fixed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trial ID *
              </label>
              <input
                type="text"
                required
                value={formData.trial_id}
                onChange={(e) =>
                  setFormData({ ...formData, trial_id: e.target.value })
                }
                placeholder="e.g., NCT12345678"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Version Name *
              </label>
              <input
                type="text"
                required
                value={formData.version_name}
                onChange={(e) =>
                  setFormData({ ...formData, version_name: e.target.value })
                }
                placeholder="e.g., v1.0, Initial, Q1-2025"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as
                      | "in_progress"
                      | "completed"
                      | "archived",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-800 rounded-md text-sm">
              {error}
            </div>
          )}
        </form>
      </div>
    </Modal>
  );
};

export default AdminSiteSelectionModal;
