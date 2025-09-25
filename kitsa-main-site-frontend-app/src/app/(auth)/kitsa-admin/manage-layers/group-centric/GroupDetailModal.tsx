"use client";
import React, { useState } from "react";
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
  const [activeTab, setActiveTab] = useState<'overview' | 'organizations' | 'layers'>('overview');

  if (!isOpen || !group) return null;

  const getOrgTypeColor = (orgType: string) => {
    switch (orgType?.toLowerCase()) {
      case 'kitsa':
        return 'bg-purple-100 text-purple-800';
      case 'smo':
        return 'bg-blue-100 text-blue-800';
      case 'provider':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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

  const tabs = [
    { id: 'overview', label: 'Overview', count: null },
    { id: 'organizations', label: 'Organizations', count: group.organization_count },
    { id: 'layers', label: 'Layers', count: group.layer_count },
  ];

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
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200">
          <div className="flex items-center justify-between p-6 pb-4">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {group.layer_group_name}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Group ID: {group.group_id}
              </p>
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

          {/* Tabs */}
          <div className="px-6">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count !== null && (
                    <span className="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                      {tab.count || 0}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {group.organization_count || 0}
                  </div>
                  <div className="text-sm text-blue-700">Organizations</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {group.layer_count || 0}
                  </div>
                  <div className="text-sm text-green-700">Layers</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {group.layers?.filter((layer: any) => layer.is_active).length || 0}
                  </div>
                  <div className="text-sm text-purple-700">Active Layers</div>
                </div>
              </div>

              {/* Group Information */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Group Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600">Group ID</label>
                    <p className="text-gray-900">{group.group_id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600">Group Name</label>
                    <p className="text-gray-900">{group.layer_group_name}</p>
                  </div>
                </div>
              </div>

              {/* Layer Types Summary */}
              {group.layers && group.layers.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Layer Types</h4>
                  <div className="space-y-2">
                    {Array.from(new Set(group.layers.map((layer: any) => layer.layer_table_name)))
                      .map((tableName: any) => {
                        const count = group.layers.filter((layer: any) => layer.layer_table_name === tableName).length;
                        return (
                          <div key={tableName} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{tableName}</span>
                            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                              {count} layer{count !== 1 ? 's' : ''}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Organizations Tab */}
          {activeTab === 'organizations' && (
            <div className="space-y-4">
              {group.organizations && group.organizations.length > 0 ? (
                <div className="grid gap-4">
                  {group.organizations.map((org: any) => (
                    <div key={org.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-gray-900">{org.name}</h5>
                          <p className="text-sm text-gray-600">ID: {org.id}</p>
                          <p className="text-sm text-gray-600">Unique ID: {org.org_uq_id}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getOrgTypeColor(org.org_type)}`}>
                          {org.org_type?.toUpperCase() || 'UNKNOWN'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No organizations found for this group.
                </div>
              )}
            </div>
          )}

          {/* Layers Tab */}
          {activeTab === 'layers' && (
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
          )}
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end">
          <Button title="Close" onClick={onClose} />
        </div>
      </div>
    </div>
  );
};

export default GroupDetailModal;