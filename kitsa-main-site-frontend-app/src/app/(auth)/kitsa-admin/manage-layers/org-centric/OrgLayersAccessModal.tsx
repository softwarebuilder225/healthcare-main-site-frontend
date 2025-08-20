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
  LayerInfo,
  OrgWithLayersResponse,
  getAllPrivateLayers,
} from "@/app/api/kitsa-admin/layer";

interface OrgLayersAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: OrgWithLayersResponse | null;
  onSave?: (selectedLayers: LayerInfo[]) => void;
  isSaving?: boolean;
}

const OrgLayersAccessModal: React.FC<OrgLayersAccessModalProps> = ({
  isOpen,
  onClose,
  organization,
  onSave,
  isSaving,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [allLayers, setAllLayers] = useState<any[]>([]);

  const [availableLayers, setAvailableLayers] = useState<LayerInfo[]>([]);
  const [selectedLayers, setSelectedLayers] = useState<LayerInfo[]>([]);
  const [selectedAvailableIndex, setSelectedAvailableIndex] =
    useState<number>(-1);
  const [selectedSelectedIndex, setSelectedSelectedIndex] =
    useState<number>(-1);

  useEffect(() => {
    if (allLayers) {
      const currentSelectedLayers = organization?.layers || [];
      const currentAvailableLayers = allLayers.filter(
        (layer) =>
          !currentSelectedLayers.find(
            (selected: LayerInfo) => selected.id === layer.id
          )
      );

      setSelectedLayers(currentSelectedLayers);
      setAvailableLayers(currentAvailableLayers);
    }
  }, [allLayers]);

  useEffect(() => {
    if (isOpen && organization) {
      fetchAllLayers(organization.org_id);
    }
  }, [isOpen, organization]);

  const fetchAllLayers = async (orgId: number) => {
    setIsLoading(true);
    try {
      const response = await getAllPrivateLayers({
        org_id: orgId,
      });

      const layers: LayerInfo[] = response?.layers || [];

      setAllLayers(layers);
    } catch (err: any) {
      console.log(err?.message || "Failed to fetch all private layers.");
    } finally {
      setIsLoading(false);
    }
  };

  const moveToSelected = (layers: LayerInfo[]) => {
    setSelectedLayers((prev) => [...prev, ...layers]);
    setAvailableLayers((prev) =>
      prev.filter((layer) => !layers.find((moving) => moving.id === layer.id))
    );
    setSelectedAvailableIndex(-1);
  };

  const moveToAvailable = (layers: LayerInfo[]) => {
    setAvailableLayers((prev) => [...prev, ...layers]);
    setSelectedLayers((prev) =>
      prev.filter((layer) => !layers.find((moving) => moving.id === layer.id))
    );
    setSelectedSelectedIndex(-1);
  };

  const handleSingleToSelected = () => {
    if (
      selectedAvailableIndex >= 0 &&
      selectedAvailableIndex < availableLayers.length
    ) {
      const layer = availableLayers[selectedAvailableIndex];
      moveToSelected([layer]);
    }
  };

  const handleAllToSelected = () => {
    if (availableLayers.length > 0) {
      moveToSelected([...availableLayers]);
    }
  };

  const handleSingleToAvailable = () => {
    if (
      selectedSelectedIndex >= 0 &&
      selectedSelectedIndex < selectedLayers.length
    ) {
      const layer = selectedLayers[selectedSelectedIndex];
      moveToAvailable([layer]);
    }
  };

  const handleAllToAvailable = () => {
    if (selectedLayers.length > 0) {
      moveToAvailable([...selectedLayers]);
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(selectedLayers);
    }
    onClose();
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
              Manage Organization Layers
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Layer Info */}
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

          {isLoading ? (
            <div className="flex justify-center items-center min-h-[300px] w-full">
              <Spin size="large" />
            </div>
          ) : (
            <div className="flex gap-6">
              {/* Available Organizations */}
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-3">
                  Available ({availableLayers.length})
                </h4>
                <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                  {availableLayers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <p>No available organizations</p>
                    </div>
                  ) : (
                    availableLayers.map((layer, index) => (
                      <div
                        key={layer.id}
                        className={`p-2 border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedAvailableIndex === index
                            ? "border-[#000000]"
                            : ""
                        }`}
                        onClick={() => setSelectedAvailableIndex(index)}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div>
                            <p className="font-medium text-gray-900">
                              {layer.name}
                            </p>
                          </div>
                          <div className="bg-blue-50 p-4 rounded-lg w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {layer.l1_name && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Name:
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_name}
                                  </p>
                                </div>
                              )}
                              {layer.l1_id && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 ID
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_id}
                                  </p>
                                </div>
                              )}
                              {layer.l1_v_value && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Value
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_v_value}
                                  </p>
                                </div>
                              )}
                              {layer.l1_v_label && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Version Label
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_v_label}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="bg-green-50 p-4 rounded-lg w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {layer.l2_name && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Name
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_name}
                                  </p>
                                </div>
                              )}
                              {layer.l2_id && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 ID
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_id}
                                  </p>
                                </div>
                              )}
                              {layer.l2_v_value && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Value
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_v_value}
                                  </p>
                                </div>
                              )}
                              {layer.l2_v_label && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Version Label
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_v_label}
                                  </p>
                                </div>
                              )}
                            </div>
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
                  disabled={availableLayers.length === 0}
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
                  disabled={selectedLayers.length === 0}
                  title=""
                  endIcon={<DoubleLeftOutlined />}
                  noGap
                />
              </div>

              {/* Selected Organizations */}
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-3">
                  Selected ({selectedLayers.length})
                </h4>
                <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                  {selectedLayers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <p>No selected organizations</p>
                    </div>
                  ) : (
                    selectedLayers.map((layer, index) => (
                      <div
                        key={layer.id}
                        className={`p-2 border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedSelectedIndex === index
                            ? "border-[#000000]"
                            : ""
                        }`}
                        onClick={() => setSelectedSelectedIndex(index)}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div>
                            <p className="font-medium text-[#262626]">
                              {layer.name}
                            </p>
                          </div>
                          <div className="bg-blue-50 p-4 rounded-lg w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {layer.l1_name && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Name:
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_name}
                                  </p>
                                </div>
                              )}
                              {layer.l1_id && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 ID
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_id}
                                  </p>
                                </div>
                              )}
                              {layer.l1_v_value && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Value
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_v_value}
                                  </p>
                                </div>
                              )}
                              {layer.l1_v_label && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-blue-900 mb-1">
                                    L1 Version Label
                                  </label>
                                  <p className="text-blue-800 block text-sm">
                                    {layer.l1_v_label}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="bg-green-50 p-4 rounded-lg w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {layer.l2_name && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Name
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_name}
                                  </p>
                                </div>
                              )}
                              {layer.l2_id && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 ID
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_id}
                                  </p>
                                </div>
                              )}
                              {layer.l2_v_value && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Value
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_v_value}
                                  </p>
                                </div>
                              )}
                              {layer.l2_v_label && (
                                <div className="flex flex-row gap-2">
                                  <label className="block text-sm font-medium text-green-900 mb-1">
                                    L2 Version Label
                                  </label>
                                  <p className="text-green-800 block text-sm">
                                    {layer.l2_v_label}
                                  </p>
                                </div>
                              )}
                            </div>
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
            disabled={isSaving}
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default OrgLayersAccessModal;
