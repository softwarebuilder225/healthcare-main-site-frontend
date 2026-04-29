"use client";
import React from "react";
import { Layers } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

// Layer Group Details Modal Component (for individual layer group details)
interface LayerGroupDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  layerGroup: any;
  organizationName: string;
}

const LayerGroupDetailModal: React.FC<LayerGroupDetailModalProps> = ({
  isOpen,
  onClose,
  layerGroup,
  organizationName,
}) => {
  if (!isOpen || !layerGroup) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Layer Group Details"
      headerIcon={<Layers className="h-5 w-5" />}
      size="lg"
      bodyClassName="p-6"
      footer={
        <Button
          title="Close"
          variant="tertiary"
          onClick={onClose}
          className="rounded-full px-6"
        />
      }
    >
      <div className="space-y-4">
        {/* Organization Info */}
        <div className="bg-primary/5 p-4 rounded-lg">
          <h4 className="font-medium text-kitsa-navy mb-2">Organization Name:</h4>
          <p className="text-kitsa-navy">{organizationName}</p>
        </div>

        {/* Layer Group Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Group ID
            </label>
            <p className="text-foreground bg-background p-2 rounded">{layerGroup.id}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Group Name
            </label>
            <p className="text-foreground bg-background p-2 rounded">
              {layerGroup.layer_group_name || "N/A"}
            </p>
          </div>
        </div>

        {/* Additional Group Information */}
        {layerGroup.description && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Description
            </label>
            <p className="text-foreground bg-background p-2 rounded">
              {layerGroup.description}
            </p>
          </div>
        )}

        {/* Group Status (if available) */}
        {layerGroup.is_active !== undefined && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Status
            </label>
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${layerGroup.is_active
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
                }`}
            >
              {layerGroup.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        )}

        {/* Creation/Modification Info (if available) */}
        {(layerGroup.created_at || layerGroup.updated_at) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {layerGroup.created_at && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Created At
                </label>
                <p className="text-foreground bg-background p-2 rounded">
                  {new Date(layerGroup.created_at).toLocaleString()}
                </p>
              </div>
            )}
            {layerGroup.updated_at && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Updated At
                </label>
                <p className="text-foreground bg-background p-2 rounded">
                  {new Date(layerGroup.updated_at).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Layer Count (if available) */}
        {layerGroup.layer_count !== undefined && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Layers in Group
            </label>
            <p className="text-foreground bg-background p-2 rounded">
              {layerGroup.layer_count} {layerGroup.layer_count === 1 ? "layer" : "layers"}
            </p>
          </div>
        )}

        {/* Raw Layer Group Data */}
        <div>
          <h3 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-4">Raw Layer Group Data</h3>
          <div className="bg-background p-4 rounded-lg">
            <pre className="text-sm text-foreground whitespace-pre-wrap">
              {JSON.stringify(layerGroup, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default LayerGroupDetailModal;