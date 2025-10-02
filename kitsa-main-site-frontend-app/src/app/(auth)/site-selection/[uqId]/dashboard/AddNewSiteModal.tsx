import React, { useState } from "react";
import { LoadingOutlined, PlusCircleOutlined, InfoCircleOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import { addSiteToSiteSelection } from "@/app/api/site-selection";
import SiteSearchBox from "@/components/ui/SiteSearchBox";

interface AddNewSiteModalProps {
  /** Whether the modal is open */
  isOpen: boolean;

  /** Handler called when modal should be closed */
  onClose: () => void;

  /** Site selection ID */
  siteSelectionId: string;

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
  onSiteAdded,
}: AddNewSiteModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [selectedSite, setSelectedSite] = useState<{ id: number; name: string; address?: string } | null>(null);

  const resetForm = () => {
    setSelectedSite(null);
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

      setIsSaving(true);

      await addSiteToSiteSelection({
        site_selection_id: parseInt(siteSelectionId),
        site_id: selectedSite.id,
        status: "in_progress", // Set default status to in_progress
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      customHeader={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-semibold text-gray-900">Add New Site</h2>
          <button
            onClick={handleClose}
            disabled={isSaving}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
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
            className="px-6 py-2"
          />
          <Button
            variant="secondary"
            title="Add Site"
            onClick={handleAddSite}
            disabled={isSaving || !selectedSite}
            endIcon={isSaving ? <LoadingOutlined className="animate-spin" /> : null}
            className="px-6 py-2"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        {/* Form */}
        <div className="space-y-6">
          {/* Site Search Section */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-3">
              <label className="block text-sm font-semibold text-gray-900 pt-2">
                Select Site <span className="text-red-500">*</span>
              </label>
            </div>
            <div className="col-span-9">
              <div className="relative" style={{ zIndex: 9999 }}>
                <SiteSearchBox 
                  onSiteSelect={handleSiteSelect} 
                  selectedSite={selectedSite}
                />
              </div>
              
              {/* Selected Site Preview */}
              {selectedSite && (
                <div className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold text-gray-900 truncate">
                        {selectedSite.name}
                      </p>
                      {selectedSite.address && (
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedSite.address}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2 font-medium">
                        Site ID: {selectedSite.id}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>
          
          {/* Info message about default status */}
          <div className="bg-blue-50 border-l-4 border-blue-400 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <InfoCircleOutlined className="text-blue-600 text-lg mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-blue-900 mb-1">
                  Default Status
                </h4>
                <p className="text-sm text-blue-800">
                  New sites will be added with status <span className="font-semibold">"In Progress"</span> by default. You can change the status later from the dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}