"use client";
import React, { useState, useEffect } from "react";
import {
  DoubleLeftOutlined,
  DoubleRightOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";

import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import {
  LayerGroupInfo,
  OrgWithLayerGroupsResponse,
  getLayerCentricLayers, // This should fetch all layer groups
} from "@/app/api/kitsa-admin/layer";

interface OrgLayerGroupsAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: OrgWithLayerGroupsResponse | null;
  onSave?: (selectedLayerGroups: LayerGroupInfo[]) => void;
  isSaving?: boolean;
}

const OrgLayerGroupsAccessModal: React.FC<OrgLayerGroupsAccessModalProps> = ({
  isOpen,
  onClose,
  organization,
  onSave,
  isSaving,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [allLayerGroups, setAllLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [initialSelectedLayerGroups, setInitialSelectedLayerGroups] = useState<LayerGroupInfo[]>([]);

  const [availableLayerGroups, setAvailableLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [selectedLayerGroups, setSelectedLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [selectedAvailableIndex, setSelectedAvailableIndex] = useState<number>(-1);
  const [selectedSelectedIndex, setSelectedSelectedIndex] = useState<number>(-1);

  useEffect(() => {
    if (allLayerGroups.length > 0) {
      const currentSelectedGroups = organization?.layer_groups || [];
      const currentAvailableGroups = allLayerGroups.filter(
        (group) =>
          !currentSelectedGroups.find(
            (selected: LayerGroupInfo) => selected.id === group.id
          )
      );

      setSelectedLayerGroups(currentSelectedGroups);
      setAvailableLayerGroups(currentAvailableGroups);
      setInitialSelectedLayerGroups(currentSelectedGroups);
    }
  }, [allLayerGroups, organization]);

  useEffect(() => {
    if (isOpen && organization) {
      fetchAllLayerGroups();
    }
  }, [isOpen, organization]);

  const fetchAllLayerGroups = async () => {
    setIsLoading(true);
    try {
      // Fetch all layer groups from the system
      const response = await getLayerCentricLayers({
        page: 0,
        limit: 100,
      });

      // Extract unique layer groups from the response
      const groupsSet = new Set<string>();
      const uniqueGroups: LayerGroupInfo[] = [];

      if (response?.groups) {
        response.groups.forEach(group => {
          const key = `${group.group_id}-${group.layer_group_name}`;
          if (!groupsSet.has(key)) {
            groupsSet.add(key);
            uniqueGroups.push({
              id: group.group_id,
              layer_group_name: group.layer_group_name
            });
          }
        });
      }

      setAllLayerGroups(uniqueGroups);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch all layer groups.");
      setAllLayerGroups([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  const moveToSelected = (groups: LayerGroupInfo[]) => {
    setSelectedLayerGroups((prev) => [...prev, ...groups]);
    setAvailableLayerGroups((prev) =>
      prev.filter((group) => !groups.find((moving) => moving.id === group.id))
    );
    setSelectedAvailableIndex(-1);
  };

  const moveToAvailable = (groups: LayerGroupInfo[]) => {
    setAvailableLayerGroups((prev) => [...prev, ...groups]);
    setSelectedLayerGroups((prev) =>
      prev.filter((group) => !groups.find((moving) => moving.id === group.id))
    );
    setSelectedSelectedIndex(-1);
  };

  const handleSingleToSelected = () => {
    if (
      selectedAvailableIndex >= 0 &&
      selectedAvailableIndex < availableLayerGroups.length
    ) {
      const group = availableLayerGroups[selectedAvailableIndex];
      moveToSelected([group]);
    }
  };

  const handleAllToSelected = () => {
    if (availableLayerGroups.length > 0) {
      moveToSelected([...availableLayerGroups]);
    }
  };

  const handleSingleToAvailable = () => {
    if (
      selectedSelectedIndex >= 0 &&
      selectedSelectedIndex < selectedLayerGroups.length
    ) {
      const group = selectedLayerGroups[selectedSelectedIndex];
      moveToAvailable([group]);
    }
  };

  const handleAllToAvailable = () => {
    if (selectedLayerGroups.length > 0) {
      moveToAvailable([...selectedLayerGroups]);
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(selectedLayerGroups);
    }
  };

  const isSelectionChanged = () => {
    if (initialSelectedLayerGroups.length !== selectedLayerGroups.length) return true;
    const initialIds = initialSelectedLayerGroups.map(g => g.id).sort();
    const selectedIds = selectedLayerGroups.map(g => g.id).sort();
    return initialIds.some((id, idx) => id !== selectedIds[idx]);
  };

  if (!isOpen || !organization) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white rounded-t-lg border-b border-gray-200 flex items-center justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Manage Organization Layer Groups
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {organization.org_name || `Organization ${organization.org_id}`} •{" "}
              {organization.layer_group_count} layer groups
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
          {/* Organization Info */}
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
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${organization.org_type === "kitsa"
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

          {isLoading ? (
            <div className="flex justify-center items-center min-h-[300px] w-full">
              <Spin size="large" />
            </div>
          ) : (
            <div className="flex gap-6">
              {/* Available Layer Groups */}
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-3">
                  Available Layer Groups ({availableLayerGroups.length})
                </h4>
                <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                  {availableLayerGroups.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <p>No available layer groups</p>
                    </div>
                  ) : (
                    availableLayerGroups.map((group, index) => (
                      <div
                        key={group.id}
                        className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedAvailableIndex === index
                          ? "bg-blue-50 border-blue-200"
                          : ""
                          }`}
                        onClick={() => setSelectedAvailableIndex(index)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                ID: {group.id}
                              </span>
                            </div>
                            <p className="font-medium text-gray-900 mb-1">
                              {group.layer_group_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              Layer Group
                            </p>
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
                  title=""
                  endIcon={<RightOutlined />}
                  noGap
                />

                <Button
                  variant="primary"
                  onClick={handleAllToSelected}
                  disabled={availableLayerGroups.length === 0}
                  title=""
                  endIcon={<DoubleRightOutlined />}
                  noGap
                />

                <div className="border-t border-gray-300 my-2"></div>

                <Button
                  variant="primary"
                  onClick={handleSingleToAvailable}
                  disabled={selectedSelectedIndex === -1}
                  title=""
                  endIcon={<LeftOutlined />}
                  noGap
                />

                <Button
                  variant="primary"
                  onClick={handleAllToAvailable}
                  disabled={selectedLayerGroups.length === 0}
                  title=""
                  endIcon={<DoubleLeftOutlined />}
                  noGap
                />
              </div>

              {/* Selected Layer Groups */}
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-3">
                  Selected Layer Groups ({selectedLayerGroups.length})
                </h4>
                <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                  {selectedLayerGroups.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <p>No selected layer groups</p>
                    </div>
                  ) : (
                    selectedLayerGroups.map((group, index) => (
                      <div
                        key={group.id}
                        className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedSelectedIndex === index
                          ? "bg-green-50 border-green-200"
                          : ""
                          }`}
                        onClick={() => setSelectedSelectedIndex(index)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                ID: {group.id}
                              </span>
                            </div>
                            <p className="font-medium text-gray-900 mb-1">
                              {group.layer_group_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              Layer Group
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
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
  );
};

export default OrgLayerGroupsAccessModal;