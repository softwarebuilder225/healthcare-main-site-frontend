"use client";
import React, { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import {
  DoubleLeftOutlined,
  DoubleRightOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";

interface Organization {
  id: number;
  name: string;
  type: string;
  is_active: boolean;
}

interface LayerOrgsModalProps {
  isOpen: boolean;
  onClose: () => void;
  layer: any;
  onSave?: (selectedOrgs: Organization[]) => void;
}

const LayerOrgsModal: React.FC<LayerOrgsModalProps> = ({
  isOpen,
  onClose,
  layer,
  onSave,
}) => {
  const [availableOrgs, setAvailableOrgs] = useState<Organization[]>([]);
  const [selectedOrgs, setSelectedOrgs] = useState<Organization[]>([]);
  const [selectedAvailableIndex, setSelectedAvailableIndex] =
    useState<number>(-1);
  const [selectedSelectedIndex, setSelectedSelectedIndex] =
    useState<number>(-1);

  // Mock data - replace with actual API call
  useEffect(() => {
    if (isOpen) {
      // Simulate available organizations
      const mockAvailable = [
        { id: 1, name: "KITSA", type: "kitsa", is_active: true },
        {
          id: 2,
          name: "Sponsor",
          type: "company",
          is_active: true,
        },
        { id: 3, name: "IHM", type: "company", is_active: true },
        { id: 4, name: "Site", type: "company", is_active: true },
        { id: 5, name: "Any pharma", type: "company", is_active: true },
      ];

      // Simulate already selected organizations
      const mockSelected = [
        {
          id: 6,
          name: "Care United",
          type: "company",
          is_active: true,
        },
      ];

      setAvailableOrgs(mockAvailable);
      setSelectedOrgs(mockSelected);
    }
  }, [isOpen]);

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
    onClose();
  };

  if (!isOpen || !layer) return null;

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
              Manage Layer Organizations
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {layer.name || `Layer ${layer.id}`} • Select organizations to
              grant access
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Layer ID
                </label>
                <p className="text-blue-800">{layer.id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
                  Layer Name
                </label>
                <p className="text-blue-800">{layer.name || "N/A"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-1">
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
            </div>
          </div>

          {/* Shuttle Control */}
          <div className="flex gap-6">
            {/* Available Organizations */}
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 mb-3">Available</h4>
              <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                {availableOrgs.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <p>No available organizations</p>
                  </div>
                ) : (
                  availableOrgs.map((org, index) => (
                    <div
                      key={org.id}
                      className={`p-2 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedAvailableIndex === index
                          ? "bg-blue-50 border-blue-200"
                          : ""
                      }`}
                      onClick={() => setSelectedAvailableIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {org.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              org.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {org.is_active ? "Active" : "Inactive"}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              org.type === "kitsa"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {org.type}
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
                title=""
                endIcon={<RightOutlined />}
                noGap
              />

              <Button
                variant="primary"
                onClick={handleAllToSelected}
                disabled={availableOrgs.length === 0}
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
                disabled={selectedOrgs.length === 0}
                title=""
                endIcon={<DoubleLeftOutlined />}
                noGap
              />
            </div>

            {/* Selected Organizations */}
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 mb-3">Selected</h4>
              <div className="border border-gray-200 rounded-lg bg-white min-h-[300px] max-h-[400px] overflow-y-auto">
                {selectedOrgs.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <p>No selected organizations</p>
                  </div>
                ) : (
                  selectedOrgs.map((org, index) => (
                    <div
                      key={org.id}
                      className={`p-2 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedSelectedIndex === index
                          ? "bg-green-50 border-green-200"
                          : ""
                      }`}
                      onClick={() => setSelectedSelectedIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[#262626]">
                            {org.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              org.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {org.is_active ? "Active" : "Inactive"}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              org.type === "kitsa"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {org.type}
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
        <div className="sticky bottom-0 z-10 bg-gray-50 rounded-b-lg border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <Button title="Cancel" onClick={onClose} variant="primary" />
          <Button
            title="Save Changes"
            onClick={handleSave}
            variant="secondary"
          />
        </div>
      </div>
    </div>
  );
};

export default LayerOrgsModal;
