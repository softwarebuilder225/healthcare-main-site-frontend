"use client";
import React, { useState, useEffect } from "react";
import { Building2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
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

  if (!layerGroup) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Layer Group Organizations"
      headerIcon={<Building2 className="h-5 w-5" />}
      size="2xl"
      bodyClassName="p-6"
      footer={
        <div className="flex justify-between items-center w-full">
          <div className="text-sm text-muted-foreground">
            {selectedOrgs.length === 0
              ? "No organizations will have access to this layer group"
              : `${selectedOrgs.length} organization${selectedOrgs.length === 1 ? '' : 's'} will have access`
            }
          </div>
          <div className="flex gap-3">
            <Button title="Cancel" onClick={onClose} variant="tertiary" className="rounded-full px-6" />
            <Button
              title="Save Changes"
              onClick={handleSave}
              variant="secondary"
              disabled={isSaving || !isSelectionChanged()}
              className="rounded-full px-6"
              endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
            />
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Layer Group Info */}
        <div className="bg-primary/5 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Group ID
              </label>
              <p className="text-kitsa-navy font-mono">{layerGroup.group_id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Group Name
              </label>
              <p className="text-kitsa-navy font-medium">{layerGroup.layer_group_name || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-kitsa-navy mb-1">
                Current Access
              </label>
              <p className="text-kitsa-navy">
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
            <h4 className="font-medium text-foreground mb-3">
              Available Organizations ({availableOrgs.length})
            </h4>
            <div className="border border-border rounded-lg bg-card min-h-[300px] max-h-[400px] overflow-y-auto">
              {availableOrgs.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <div className="mb-2">
                    <svg
                      className="w-12 h-12 mx-auto text-border"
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
                    className={`p-3 border-b border-border cursor-pointer hover:bg-background transition-colors ${selectedAvailableIndex === index
                      ? "bg-primary/5 border-primary/20"
                      : ""
                      }`}
                    onClick={() => setSelectedAvailableIndex(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground truncate">
                          {org.name || "Unnamed Organization"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          (ID: {org.id})
                        </span>
                      </div>
                      <div className="ml-3 flex-shrink-0">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${org.org_type === "kitsa"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-primary/10 text-kitsa-navy"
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

            <div className="border-t border-border my-2"></div>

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
            <h4 className="font-medium text-foreground mb-3">
              Organizations with Access ({selectedOrgs.length})
            </h4>
            <div className="border border-border rounded-lg bg-card min-h-[300px] max-h-[400px] overflow-y-auto">
              {selectedOrgs.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  <div className="mb-2">
                    <svg
                      className="w-12 h-12 mx-auto text-border"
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
                    className={`p-3 border-b border-border cursor-pointer hover:bg-background transition-colors ${selectedSelectedIndex === index
                      ? "bg-green-50 border-green-200"
                      : ""
                      }`}
                    onClick={() => setSelectedSelectedIndex(index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground truncate">
                          {org.name || "Unnamed Organization"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          (ID: {org.id})
                        </span>
                      </div>
                      <div className="ml-3 flex-shrink-0">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${org.org_type === "kitsa"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-primary/10 text-kitsa-navy"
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
    </Modal>
  );
};

export default GroupOrgsAccessModal;