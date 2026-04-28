import React from "react";

import { AdminSiteSelection } from "@/types/site-selection";
import Modal from "../Modal";
import Button from "../Button";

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
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Delete"
      size="md"
      disableBackdropClose
      disableEscapeClose
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button
            title="Cancel"
            variant="tertiary"
            type="button"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={loading ? "Deleting..." : "Delete"}
            variant="tertiary"
            type="button"
            onClick={() => {
              void onConfirm();
            }}
            disabled={loading}
            className="bg-red-600 text-white hover:bg-red-700"
          />
        </div>
      }
    >
      <div className="px-6 py-6">
        <p className="text-muted-foreground">
          Are you sure you want to delete site selection
          &nbsp;<strong className="font-semibold text-foreground">
            {site?.site_selection_uq_id}
          </strong>
          &nbsp;(<strong className="font-semibold text-foreground">{site?.trial_id}</strong>)? This action cannot be undone.
        </p>
      </div>
    </Modal>
  );
};

export default AdminSiteSelectionDeleteConfirmModal;
