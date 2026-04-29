"use client";
import React from "react";
import { Layers } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

// Group Details Modal Component
interface GroupDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: any;
}

const GroupDetailModal: React.FC<GroupDetailModalProps> = ({
  isOpen,
  onClose,
  group,
}) => {
  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  const getVisibilityColor = (isPublic: boolean) => {
    return isPublic
      ? "bg-primary/10 text-kitsa-navy"
      : "bg-yellow-100 text-yellow-800";
  };

  const layersCount = group?.layers ? group.layers.length : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={group?.layer_group_name ?? ""}
      headerIcon={<Layers className="h-5 w-5" />}
      size="2xl"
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
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 bg-primary/10 text-kitsa-navy rounded-full text-sm font-medium">
            {layersCount} {layersCount === 1 ? "Layer" : "Layers"}
          </span>
        </div>

        {group?.layers && group.layers.length > 0 ? (
          <div className="space-y-4">
            {group.layers.map((layer: any) => (
              <div key={layer.id} className="border border-border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-foreground">{layer.name}</h5>
                    <p className="text-sm text-muted-foreground">ID: {layer.id}</p>
                    <p className="text-sm text-muted-foreground">Table: {layer.layer_table_name}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(layer.is_active)}`}>
                      {layer.is_active ? "Active" : "Inactive"}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getVisibilityColor(layer.is_public)}`}>
                      {layer.is_public ? "Public" : "Private"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  {layer.l1_name && (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        {layer.l1_name}
                      </label>
                      <p className="text-sm text-foreground">{layer.l1_v_label || layer.l1_v_value}</p>
                    </div>
                  )}
                  {layer.l2_name && (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        {layer.l2_name}
                      </label>
                      <p className="text-sm text-foreground">{layer.l2_v_label || layer.l2_v_value}</p>
                    </div>
                  )}
                  {layer.l3_name && (
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        {layer.l3_name}
                      </label>
                      <p className="text-sm text-foreground">{layer.l3_v_label || layer.l3_v_value}</p>
                    </div>
                  )}
                </div>

                {layer.map_properties && layer.map_properties.length > 0 && (
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Map Properties
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {layer.map_properties.map((prop: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-primary/5 text-primary rounded text-xs">
                          {prop}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No layers found for this group.
          </div>
        )}
      </div>
    </Modal>
  );
};

export default GroupDetailModal;
