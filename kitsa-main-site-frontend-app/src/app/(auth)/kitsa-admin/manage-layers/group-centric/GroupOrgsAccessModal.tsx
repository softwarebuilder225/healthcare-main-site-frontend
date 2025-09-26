"use client";
import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";

import {
  DoubleLeftOutlined,
  DoubleRightOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";

interface Organization {
  id: number;
  org_uq_id?: string;
  name?: string;
  org_type?: string;
}

interface LayerGroup {
  group_id: number;
  layer_group_name: string;
  organizations: Organization[];
  organization_count: number;
}

interface GroupOrgsAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  layerGroup: LayerGroup | null;
  onSave?: (selectedOrgs: Organization[]) => void;
  isSaving?: boolean;
  allOrgs: Organization[];
}

const GroupOrgsAccessModal: React.FC<GroupOrgsAccessModalProps> = ({
  isOpen,
  onClose,
  layerGroup,
  onSave,
  isSaving,
  allOrgs,
}) => {
  const [availableOrgs, setAvailableOrgs] = useState<Organization[]>([]);
  const [selectedOrgs, setSelectedOrgs] = useState<Organization[]>([]);
  const [initialSelectedOrgs, setInitialSelectedOrgs] = useState<Organization[]>([]);
  const [selectedAvailableIndex, setSelectedAvailableIndex] =
    useState<number>(-1);
  const [selectedSelectedIndex, setSelectedSelectedIndex] =
    useState<number>(-1);

  useEffect(() => {
    if (isOpen && layerGroup && allOrgs) {
      const currentSelectedOrgs = layerGroup.organizations || [];
      const currentAvailableOrgs = allOrgs.filter(
        (org) =>
          !currentSelectedOrgs.find(
            (selected: Organization) => selected.id === org.id
          )
      );

      setSelectedOrgs(currentSelectedOrgs);
      setAvailableOrgs(currentAvailableOrgs);
      setInitialSelectedOrgs(currentSelectedOrgs);
    }
  }, [isOpen, layerGroup, allOrgs]);

  const isSelectionChanged = () => {
    if (initialSelectedOrgs.length !== selectedOrgs.length) return true;
    const initialIds = initialSelectedOrgs.map(o => o.id).sort();
    const selectedIds = selectedOrgs.map(o => o.id).sort();
    return initialIds.some((id, idx) => id !== selectedIds[idx]);
  };

  const moveToSelected = (orgs: Organization[]) => {
    setSelectedOrgs((prev) => [...prev, ...orgs]);
    setAvailableOrgs((prev) =>
      prev.filter((org) => !orgs.find((moving) => moving.id === org.id))
    );
    setSelectedAvailableIndex(-1);
  };

  const moveToAvailable = (orgs: Organization[]) => {
    setAvailableOrgs((prev) => [...prev, ...orgs]);
    setSelectedOrgs((prev) =>
      prev.filter((org) => !orgs.find((moving) => moving.id === org.id))
    );
    setSelectedSelectedIndex(-1);
  };

  const handleSingleToSelected = () => {
    if (
      selectedAvailableIndex >= 0 &&
      selectedAvailableIndex < availableOrgs.length
    ) {
      const org = availableOrgs[selectedAvailableIndex];
      moveToSelected([org]);
    }
  };

  const handleAllToSelected = () => {
    if (availableOrgs.length > 0) {
      moveToSelected([...availableOrgs]);
    }
  };

  const handleSingleToAvailable = () => {
    if (
      selectedSelectedIndex >= 0 &&
      selectedSelectedIndex < selectedOrgs.length
    ) {
      const org = selectedOrgs[selectedSelectedIndex];
      moveToAvailable([org]);
    }
  };

  const handleAllToAvailable = () => {
    if (selectedOrgs.length > 0) {
      moveToAvailable([...selectedOrgs]);
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(selectedOrgs);
    }
  };

  if (!isOpen || !layerGroup) return null;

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
        <div className="sticky top-0 z-10 bg-gray-50 rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Manage Layer Group Organizations
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Control which organizations have access to this layer group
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Layer Group Info */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Group ID
                </label>
                <p className="text-blue-800 font-mono">{layerGroup.group_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Group Name
                </label>
                <p className="text-blue-800 font-medium">{layerGroup.layer_group_name || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Current Access
                </label>
                <p className="text-blue-800">
                  <span className="font-semibold">{layerGroup.organization_count}</span>{" "}
                  {layerGroup.organization_count === 1 ? "organization has" : "organizations have"} access
                </p>
              </div>
            </div>
          </div>

          {/* Shuttle Control */}
          <div className="flex gap-6">
            {/* Available Organizations */}
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 mb-3">
                Available Organizations ({availableOrgs.length})
              </h4>
              <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                {availableOrgs.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <div className="mb-2">
                      <svg
                        className="w-12 h-12 mx-auto text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                    <p>No available organizations</p>
                    <p className="text-xs mt-1">All organizations already have access</p>
                  </div>
                ) : (
                  availableOrgs.map((org, index) => (
                    <div
                      key={org.id}
                      className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedAvailableIndex === index
                        ? "bg-blue-50 border-blue-200"
                        : ""
                        }`}
                      onClick={() => setSelectedAvailableIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 truncate">
                            {org.name || "Unnamed Organization"}
                          </span>
                          <span className="text-sm text-gray-500">
                            (ID: {org.id})
                          </span>
                        </div>
                        <div className="ml-3 flex-shrink-0">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${org.org_type === "kitsa"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-blue-100 text-blue-800"
                              }`}
                          >
                            {org.org_type || "unknown"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex flex-col justify-center gap-4">
              <Button
                variant="primary"
                onClick={handleSingleToSelected}
                disabled={selectedAvailableIndex === -1}
                title="Add selected organization"
                endIcon={<RightOutlined />}
                noGap
              />

              <Button
                variant="primary"
                onClick={handleAllToSelected}
                disabled={availableOrgs.length === 0}
                title="Add all organizations"
                endIcon={<DoubleRightOutlined />}
                noGap
              />

              <div className="border-t border-gray-300 my-2"></div>

              <Button
                variant="primary"
                onClick={handleSingleToAvailable}
                disabled={selectedSelectedIndex === -1}
                title="Remove selected organization"
                endIcon={<LeftOutlined />}
                noGap
              />

              <Button
                variant="primary"
                onClick={handleAllToAvailable}
                disabled={selectedOrgs.length === 0}
                title="Remove all organizations"
                endIcon={<DoubleLeftOutlined />}
                noGap
              />
            </div>

            {/* Selected Organizations */}
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 mb-3">
                Organizations with Access ({selectedOrgs.length})
              </h4>
              <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                {selectedOrgs.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <div className="mb-2">
                      <svg
                        className="w-12 h-12 mx-auto text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                    <p>No organizations selected</p>
                    <p className="text-xs mt-1">Add organizations to grant access</p>
                  </div>
                ) : (
                  selectedOrgs.map((org, index) => (
                    <div
                      key={org.id}
                      className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedSelectedIndex === index
                        ? "bg-green-50 border-green-200"
                        : ""
                        }`}
                      onClick={() => setSelectedSelectedIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 truncate">
                            {org.name || "Unnamed Organization"}
                          </span>
                          <span className="text-sm text-gray-500">
                            (ID: {org.id})
                          </span>
                        </div>
                        <div className="ml-3 flex-shrink-0">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${org.org_type === "kitsa"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-blue-100 text-blue-800"
                              }`}
                          >
                            {org.org_type || "unknown"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedOrgs.length === 0
              ? "No organizations will have access to this layer group"
              : `${selectedOrgs.length} organization${selectedOrgs.length === 1 ? '' : 's'} will have access`
            }
          </div>
          <div className="flex gap-3">
            <Button title="Cancel" onClick={onClose} variant="primary" />
            <Button
              title="Save Changes"
              onClick={handleSave}
              variant="secondary"
              disabled={isSaving || !isSelectionChanged()}
              endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupOrgsAccessModal;