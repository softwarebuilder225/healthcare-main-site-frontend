"use client";
import React from "react";
import Button from "@/components/ui/Button";

// Layer Details Modal Component (for individual layer details)
interface LayerDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  layer: any;
  organizationName: string;
}

const LayerDetailsModal: React.FC<LayerDetailsModalProps> = ({
  isOpen,
  onClose,
  layer,
  organizationName,
}) => {
  if (!isOpen || !layer) return null;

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
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <h3 className="text-lg font-semibold text-gray-900">Layer Details</h3>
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
            <h4 className="font-medium text-blue-900 mb-2">Organization</h4>
            <p className="text-blue-800">{organizationName}</p>
          </div>

          {/* Layer Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layer ID
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">{layer.id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Layer Name
              </label>
              <p className="text-gray-900 bg-gray-50 p-2 rounded">
                {layer.name || "N/A"}
              </p>
            </div>
          </div>

          {/* Layer Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  layer.is_active
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {layer.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Visibility
              </label>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  layer.is_public
                    ? "bg-blue-100 text-blue-800"
                    : "bg-orange-100 text-orange-800"
                }`}
              >
                {layer.is_public ? "Public" : "Private"}
              </span>
            </div>
          </div>

          {/* L1 Information */}
          {(layer.l1_name || layer.l1_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L1 Information</h4>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l1_name && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Name
                      </label>
                      <p className="text-blue-800">{layer.l1_name}</p>
                    </div>
                  )}
                  {layer.l1_id && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 ID
                      </label>
                      <p className="text-blue-800">{layer.l1_id}</p>
                    </div>
                  )}
                  {layer.l1_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Value
                      </label>
                      <p className="text-blue-800">{layer.l1_v_value}</p>
                    </div>
                  )}
                  {layer.l1_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-blue-900 mb-1">
                        L1 Version Label
                      </label>
                      <p className="text-blue-800">{layer.l1_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* L2 Information */}
          {(layer.l2_name || layer.l2_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L2 Information</h4>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l2_name && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Name
                      </label>
                      <p className="text-green-800">{layer.l2_name}</p>
                    </div>
                  )}
                  {layer.l2_id && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 ID
                      </label>
                      <p className="text-green-800">{layer.l2_id}</p>
                    </div>
                  )}
                  {layer.l2_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Value
                      </label>
                      <p className="text-green-800">{layer.l2_v_value}</p>
                    </div>
                  )}
                  {layer.l2_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-green-900 mb-1">
                        L2 Version Label
                      </label>
                      <p className="text-green-800">{layer.l2_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* L3 Information */}
          {(layer.l3_name || layer.l3_v_label) && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">L3 Information</h4>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {layer.l3_name && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Name
                      </label>
                      <p className="text-purple-800">{layer.l3_name}</p>
                    </div>
                  )}
                  {layer.l3_id && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 ID
                      </label>
                      <p className="text-purple-800">{layer.l3_id}</p>
                    </div>
                  )}
                  {layer.l3_v_value && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Value
                      </label>
                      <p className="text-purple-800">{layer.l3_v_value}</p>
                    </div>
                  )}
                  {layer.l3_v_label && (
                    <div>
                      <label className="block text-sm font-medium text-purple-900 mb-1">
                        L3 Version Label
                      </label>
                      <p className="text-purple-800">{layer.l3_v_label}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Additional Properties */}
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Raw Layer Data</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(layer, null, 2)}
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

export default LayerDetailsModal;
