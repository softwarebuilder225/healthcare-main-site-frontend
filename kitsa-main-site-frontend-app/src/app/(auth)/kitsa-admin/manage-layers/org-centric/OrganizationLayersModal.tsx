"use client";
import React from "react";
import Button from "@/components/ui/Button";
import { OrganizationWithLayersResponse } from "@/app/api/kitsa-admin/layer";

// Organization Layers Modal Component (for all organization layers)
interface OrganizationLayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: OrganizationWithLayersResponse | null;
}

const OrganizationLayersModal: React.FC<OrganizationLayersModalProps> = ({
  isOpen,
  onClose,
  organization,
}) => {
  if (!isOpen || !organization) return null;

  const renderLayerCard = (layer: any, index: number) => (
    <div
      key={layer.id}
      className="border border-gray-200 rounded-lg p-4 space-y-3"
    >
      {/* Layer Header */}
      <div className="flex items-start justify-between">
        <div>
          <h5 className="font-medium text-gray-900">{layer.name}</h5>
          <p className="text-sm text-gray-500">
            ID: {layer.id} • Layer ID: {layer.layer_id}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              layer.is_active
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {layer.is_active ? "Active" : "Inactive"}
          </span>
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

      {/* Layer Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* L1 Information */}
        {layer.l1_name && (
          <div className="bg-blue-50 p-3 rounded">
            <h6 className="font-medium text-blue-900 text-sm mb-2">
              L1 - {layer.l1_name}
            </h6>
            <p className="text-xs text-blue-700">ID: {layer.l1_id}</p>
            <p className="text-xs text-blue-700">Value: {layer.l1_v_value}</p>
            <p className="text-sm text-blue-800 font-medium mt-1">
              {layer.l1_v_label}
            </p>
          </div>
        )}

        {/* L2 Information */}
        {layer.l2_name && (
          <div className="bg-green-50 p-3 rounded">
            <h6 className="font-medium text-green-900 text-sm mb-2">
              L2 - {layer.l2_name}
            </h6>
            <p className="text-xs text-green-700">ID: {layer.l2_id}</p>
            <p className="text-xs text-green-700">Value: {layer.l2_v_value}</p>
            <p className="text-sm text-green-800 font-medium mt-1">
              {layer.l2_v_label}
            </p>
          </div>
        )}

        {/* L3 Information */}
        {layer.l3_name && (
          <div className="bg-purple-50 p-3 rounded">
            <h6 className="font-medium text-purple-900 text-sm mb-2">
              L3 - {layer.l3_name}
            </h6>
            <p className="text-xs text-purple-700">ID: {layer.l3_id}</p>
            <p className="text-xs text-purple-700">Value: {layer.l3_v_value}</p>
            <p className="text-sm text-purple-800 font-medium mt-1">
              {layer.l3_v_label}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Organization Layer Details
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {organization.org_name || `Organization ${organization.org_id}`} •{" "}
              {organization.layer_count} layers
            </p>
          </div>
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
        <div className="flex-1 overflow-y-auto p-6">
          {/* Organization Summary */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization Name
                </label>
                <p className="text-blue-800">
                  {organization.org_name || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Organization ID
                </label>
                <p className="text-blue-800">{organization.org_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Unique ID
                </label>
                <p className="text-blue-800">
                  {organization.org_uq_id || "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Type
                </label>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    organization.org_type === "kitsa"
                      ? "bg-orange-100 text-orange-800"
                      : organization.org_type === "company"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {organization.org_type || "Unknown"}
                </span>
              </div>
            </div>
          </div>

          {/* Layers Section */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">
              Accessible Layers ({organization.layer_count})
            </h4>
            {organization.layers && organization.layers.length > 0 ? (
              <div className="space-y-4">
                {organization.layers.map((layer, index) =>
                  renderLayerCard(layer, index)
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No layers found for this organization.</p>
              </div>
            )}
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

export default OrganizationLayersModal;
