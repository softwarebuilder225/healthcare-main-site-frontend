"use client";
import React from "react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gray-50 rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <h3 className="text-lg font-semibold text-gray-900">Layer Group Details</h3>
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Organization Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Organization Name:</h4>
            <p className="text-blue-800">{organizationName}</p>
          </div>

          {/* Layer Group Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Group ID
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">{layerGroup.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Group Name
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {layerGroup.layer_group_name || "N/A"}
              </p>
            </div>
          </div>

          {/* Additional Group Information */}
          {layerGroup.description && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {layerGroup.description}
              </p>
            </div>
          )}

          {/* Group Status (if available) */}
          {layerGroup.is_active !== undefined && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Created At
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-2 rounded">
                    {new Date(layerGroup.created_at).toLocaleString()}
                  </p>
                </div>
              )}
              {layerGroup.updated_at && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Updated At
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-2 rounded">
                    {new Date(layerGroup.updated_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Layer Count (if available) */}
          {layerGroup.layer_count !== undefined && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layers in Group
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {layerGroup.layer_count} {layerGroup.layer_count === 1 ? 'layer' : 'layers'}
              </p>
            </div>
          )}

          {/* Raw Layer Group Data */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Raw Layer Group Data</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(layerGroup, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end">
          <Button title="Close" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};

export default LayerGroupDetailModal;