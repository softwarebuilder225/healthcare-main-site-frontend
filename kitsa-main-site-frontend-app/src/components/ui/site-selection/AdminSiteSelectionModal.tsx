import React, { useEffect, useState } from "react";

import { AutocompleteOption } from "@/types/pipelines";

import {
  AdminSiteSelection,
  AdminSiteSelectionForm,
} from "@/types/site-selection";
import Autocomplete from "../Autocomplete";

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
  const [formData, setFormData] = useState<AdminSiteSelectionForm>({
    org_id: site?.org_id || 0,
    trial_id: site?.trial_id || "",
    version_name: site?.version_name || "",
    status: site?.status || "in_progress",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<AutocompleteOption | null>(
    null
  );

  useEffect(() => {
    if (!site || orgOptions.length === 0) return;

    const found = orgOptions.find(
      (item) => parseInt(item.value) === site.org_id
    );

    if (found) {
      setSelectedOrg(found);
    }
  });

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">
          {mode === "edit"
            ? "Edit Site Selection"
            : "Create New Site Selection"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Organization *
              </label>

              <Autocomplete
                options={orgOptions}
                value={selectedOrg}
                onChange={(newValue) => {
                  setSelectedOrg(newValue);
                  setFormData((prev) => ({
                    ...prev,
                    org_id: parseInt(newValue.value),
                  }));
                }}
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

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSiteSelectionModal;
