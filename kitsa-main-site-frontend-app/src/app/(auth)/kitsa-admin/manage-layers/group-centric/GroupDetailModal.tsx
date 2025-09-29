"use client";
import React from "react";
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
  if (!isOpen || !group) return null;

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  const getVisibilityColor = (isPublic: boolean) => {
    return isPublic 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-yellow-100 text-yellow-800';
  };

  const layersCount = group.layers ? group.layers.length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gray-50 rounded-t-lg border-b border-gray-200">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-semibold text-gray-900">
                {group.layer_group_name}
              </h3>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                {layersCount} {layersCount === 1 ? 'Layer' : 'Layers'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {group.layers && group.layers.length > 0 ? (
              <div className="space-y-4">
                {group.layers.map((layer: any) => (
                  <div key={layer.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900">{layer.name}</h5>
                        <p className="text-sm text-gray-600">ID: {layer.id}</p>
                        <p className="text-sm text-gray-600">Table: {layer.layer_table_name}</p>
                      </div>
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(layer.is_active)}`}>
                          {layer.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getVisibilityColor(layer.is_public)}`}>
                          {layer.is_public ? 'Public' : 'Private'}
                        </span>
                      </div>
                    </div>

                    {/* Layer Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                      {layer.l1_name && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600">
                            {layer.l1_name}
                          </label>
                          <p className="text-sm text-gray-900">{layer.l1_v_label || layer.l1_v_value}</p>
                        </div>
                      )}
                      {layer.l2_name && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600">
                            {layer.l2_name}
                          </label>
                          <p className="text-sm text-gray-900">{layer.l2_v_label || layer.l2_v_value}</p>
                        </div>
                      )}
                      {layer.l3_name && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600">
                            {layer.l3_name}
                          </label>
                          <p className="text-sm text-gray-900">{layer.l3_v_label || layer.l3_v_value}</p>
                        </div>
                      )}
                    </div>

                    {/* Map Properties */}
                    {layer.map_properties && layer.map_properties.length > 0 && (
                      <div className="mt-3">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Map Properties
                        </label>
                        <div className="flex flex-wrap gap-1">
                          {layer.map_properties.map((prop: string, index: number) => (
                            <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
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
              <div className="text-center py-8 text-gray-500">
                No layers found for this group.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end">
          <Button title="Close" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};

export default GroupDetailModal;