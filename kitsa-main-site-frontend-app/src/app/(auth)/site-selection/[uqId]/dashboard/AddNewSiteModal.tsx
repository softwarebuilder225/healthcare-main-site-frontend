import React, { useState } from "react";
import { LoadingOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import Select from "@/components/ui/Select";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { addSiteToSiteSelection } from "@/app/api/site-selection";
import { AutocompleteOption } from "@/types/pipelines";
import SiteSearchBox from "@/components/ui/SiteSearchBox";

interface AddNewSiteModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** Site selection ID */
  siteSelectionId: string;

  /** Available status options from API */
  statusOptions: AutocompleteOption[];

  /** Available tag options from API */
  tagOptions: AutocompleteOption[];

  /** Callback called after successful site addition */
  onSiteAdded: () => void;
}

/**
 * Modal component for adding a new site to site selection
 */
export default function AddNewSiteModal({
  isOpen,
  onClose,
  siteSelectionId,
  statusOptions = [],
  tagOptions = [],
  onSiteAdded,
}: AddNewSiteModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [selectedSite, setSelectedSite] = useState<{ id: number; name: string; address?: string } | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<AutocompleteOption | null>(null);
  const [selectedTags, setSelectedTags] = useState<AutocompleteOption[]>([]);
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setSelectedSite(null);
    setSelectedStatus(null);
    setSelectedTags([]);
    setNotes("");
  };

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const handleSiteSelect = (site: { id: number; name: string; address?: string }) => {
    setSelectedSite(site);
  };

  const handleAddSite = async () => {
    try {
      // Validation
      if (!selectedSite) {
        showErrorToast("Please select a site");
        return;
      }

      if (!selectedStatus) {
        showErrorToast("Please select a status");
        return;
      }

      setIsSaving(true);

      await addSiteToSiteSelection({
        site_selection_id: parseInt(siteSelectionId),
        site_id: selectedSite.id,
        status: selectedStatus.value,
        tags: selectedTags.map(tag => tag.value),
        notes: notes.trim() || undefined,
      });

      showSuccessToast("Successfully added site to site selection");
      resetForm();
      onClose();

      // Notify parent to refresh data
      onSiteAdded();
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to add site to site selection");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = (newValue: unknown) => {
    setSelectedStatus(newValue as AutocompleteOption);
  };

  const handleTagsChange = (newValue: unknown) => {
    setSelectedTags(newValue as AutocompleteOption[]);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Site"
      size="lg"
      disableBackdropClose={isSaving}
      disableEscapeClose={isSaving}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            onClick={handleClose}
            disabled={isSaving}
            className="px-6"
          />
          <Button
            variant="secondary"
            title="Add Site"
            onClick={handleAddSite}
            disabled={isSaving || !selectedSite}
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
            className="px-6"
          />
        </div>
      }
    >
      <div className="p-6">
        {/* Form */}
        <div className="space-y-6">
          {/* Site Search */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mt-4">
                Site <span className="text-red-500">*</span>
              </label>
            </div>
            <div className="col-span-9">
              <div className="w-full max-w-md relative" style={{ zIndex: 9999 }}>
                <SiteSearchBox 
                  onSiteSelect={handleSiteSelect} 
                  selectedSite={selectedSite}
                />
              </div>
              {selectedSite && (
                <div className="mt-3 bg-blue-50 rounded-lg p-3 border border-blue-200">
                  <p className="text-gray-800 font-medium">{selectedSite.name}</p>
                  {selectedSite.address && (
                    <p className="text-gray-600 text-sm">{selectedSite.address}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-1">Site ID: {selectedSite.id}</p>
                </div>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900">
                Status <span className="text-red-500">*</span>
              </label>
            </div>
            <div className="col-span-9">
              <Select
                value={selectedStatus}
                onChange={handleStatusChange}
                options={statusOptions}
                placeholder="Select site status"
                className="w-[250px]"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mt-2">
                Tags
              </label>
            </div>
            <div className="col-span-9">
              <Select
                isMulti
                value={selectedTags}
                onChange={handleTagsChange}
                options={tagOptions}
                placeholder="Select tags (optional)"
                className="w-[400px]"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-3">
              <label className="block text-sm font-medium text-gray-900 mt-2">
                Notes
              </label>
            </div>
            <div className="col-span-9">
              <TextField
                multiple
                rows={4}
                placeholder="Add any additional notes about this site (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                variant="primary"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}