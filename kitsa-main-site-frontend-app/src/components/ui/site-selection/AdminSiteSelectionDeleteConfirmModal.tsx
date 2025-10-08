import React from "react";

import { AdminSiteSelection } from "@/types/site-selection";

interface AdminSiteSelectionDeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: AdminSiteSelection | null;
  loading: boolean;
  onConfirm: () => Promise<void>;
}

const AdminSiteSelectionDeleteConfirmModal: React.FC<
  AdminSiteSelectionDeleteConfirmModalProps
> = ({ isOpen, onClose, site, loading, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Confirm Delete</h2>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete site selection "
          {site?.site_selection_uq_id}" (Trial: {site?.trial_id})? This action
          cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSiteSelectionDeleteConfirmModal;
