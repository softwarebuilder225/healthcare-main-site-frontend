"use client";
import React, { useState, useEffect } from "react";
import {
  DoubleLeftOutlined,
  DoubleRightOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";

import { Building2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Spin from "@/components/ui/Spin";
import Select from "@/components/ui/Select";
import {
  LayerGroupInfo,
  OrgWithLayerGroupsResponse,
  getLayerCentricLayers, // This should fetch all layer groups
} from "@/app/api/kitsa-admin/layer";

interface OrgLayerGroupsAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization: OrgWithLayerGroupsResponse | any | null; // Allow any for add mode with different org format
  onSave?: (selectedLayerGroups: LayerGroupInfo[]) => void;
  isAddMode?: boolean;
  availableOrgs?: any[];
  tableData?: OrgWithLayerGroupsResponse[]; // Add table data to get existing layer groups
  onOrgSelect?: (org: any) => void;
  isSaving?: boolean;
}

const OrgLayerGroupsAccessModal: React.FC<OrgLayerGroupsAccessModalProps> = ({
  isOpen,
  onClose,
  organization,
  onSave,
  isAddMode = false,
  availableOrgs = [],
  tableData = [],
  onOrgSelect,
  isSaving,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [allLayerGroups, setAllLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [initialSelectedLayerGroups, setInitialSelectedLayerGroups] = useState<LayerGroupInfo[]>([]);

  const [availableLayerGroups, setAvailableLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [selectedLayerGroups, setSelectedLayerGroups] = useState<LayerGroupInfo[]>([]);
  const [selectedAvailableIndex, setSelectedAvailableIndex] = useState<number>(-1);
  const [selectedSelectedIndex, setSelectedSelectedIndex] = useState<number>(-1);

  // Handle organization selection for add mode
  const handleOrgSelection = (selectedOption: any) => {
    const selectedOrg = availableOrgs.find(org => 
      (org.id || org.org_id || org.org_uq_id) === selectedOption?.value
    );
    
    if (selectedOrg && onOrgSelect) {
      // Find the organization in table data to get existing layer groups
      const orgWithLayerGroups = tableData.find(tableOrg => 
        tableOrg.org_id === (selectedOrg.id || selectedOrg.org_id) ||
        tableOrg.org_uq_id === selectedOrg.org_uq_id
      );
      
      // Create an enhanced organization object with layer groups
      const enhancedOrg = {
        ...selectedOrg,
        org_id: selectedOrg.id || selectedOrg.org_id,
        layer_groups: orgWithLayerGroups?.layer_groups || [],
        layer_group_count: orgWithLayerGroups?.layer_group_count || 0,
        org_name: selectedOrg.name || orgWithLayerGroups?.org_name,
        org_type: selectedOrg.org_type || orgWithLayerGroups?.org_type
      };
      
      onOrgSelect(enhancedOrg);
    }
  };

  // Convert organizations to select options
  const orgOptions = availableOrgs.map(org => ({
    value: org.id || org.org_id || org.org_uq_id,
    label: org.name || `Organization ${org.id || org.org_id || org.org_uq_id}`,
  }));

  useEffect(() => {
    if (allLayerGroups.length > 0) {
      // For add mode, start with no selected groups if no organization is selected yet
      // For edit mode, use the organization's existing layer groups
      const currentSelectedGroups = (isAddMode && !organization) ? [] : (organization?.layer_groups || []);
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
  }, [allLayerGroups, organization, isAddMode]);

  useEffect(() => {
    if (isOpen && (organization || isAddMode)) {
      fetchAllLayerGroups();
    }
  }, [isOpen, organization, isAddMode]);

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

  // Don't render if not open, or if in edit mode without organization
  if (!isAddMode && !organization) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAddMode ? "Add Organization Layer Groups" : "Manage Organization Layer Groups"}
      subtitle={
        !isAddMode && organization
          ? `${organization.org_name || `Organization ${organization.org_id}`} • ${organization.layer_group_count} layer groups`
          : isAddMode
          ? "Select an organization and assign layer groups"
          : undefined
      }
      headerIcon={<Building2 className="h-5 w-5" />}
      size="xl"
      bodyClassName="p-6"
      footer={
        <>
          <Button
            title="Cancel"
            variant="tertiary"
            onClick={onClose}
            className="rounded-full px-6"
          />
          <Button
            title={isAddMode ? "Add Organization" : "Save Changes"}
            onClick={handleSave}
            variant="secondary"
            disabled={isSaving || (!isAddMode && !isSelectionChanged()) || (isAddMode && !organization)}
            className="rounded-full px-6"
            endIcon={isSaving ? <Spin size="small" color="white" /> : undefined}
          />
        </>
      }
    >
      <div className="space-y-6">
          {/* Organization Info */}
          <div className="bg-primary/5 p-4 rounded-lg mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-kitsa-navy mb-1">
                  Organization Name
                </label>
                {isAddMode ? (
                  <Select
                    value={orgOptions.find(opt => opt.value === (organization?.id || organization?.org_id || organization?.org_uq_id)) || null}
                    onChange={handleOrgSelection}
                    options={orgOptions}
                    placeholder="Select an organization"
                    className="w-full"
                    isClearable
                  />
                ) : (
                  <p className="text-kitsa-navy">
                    {organization?.org_name || "N/A"}
                  </p>
                )}
              </div>
              {!isAddMode && organization && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-kitsa-navy mb-1">
                      Organization ID
                    </label>
                    <p className="text-kitsa-navy">{organization.org_id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-kitsa-navy mb-1">
                      Type
                    </label>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${organization.org_type === "kitsa"
                        ? "bg-orange-100 text-orange-800"
                        : organization.org_type === "company"
                          ? "bg-primary/10 text-kitsa-navy"
                          : "bg-green-100 text-green-800"
                        }`}
                    >
                      {organization.org_type || "Unknown"}
                    </span>
                  </div>
                </>
              )}
              {isAddMode && organization && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-kitsa-navy mb-1">
                      Organization ID
                    </label>
                    <p className="text-kitsa-navy">{organization?.id || organization?.org_id || organization?.org_uq_id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-kitsa-navy mb-1">
                      Type
                    </label>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${organization.org_type === "kitsa"
                        ? "bg-orange-100 text-orange-800"
                        : organization.org_type === "company"
                          ? "bg-primary/10 text-kitsa-navy"
                          : "bg-green-100 text-green-800"
                        }`}
                    >
                      {organization.org_type || "Unknown"}
                    </span>
                  </div>
                </>
              )}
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
                <h4 className="font-medium text-foreground mb-3">
                  Available Layer Groups ({availableLayerGroups.length})
                </h4>
                <div className="border border-border rounded-lg bg-card min-h-[300px] max-h-[400px] overflow-y-auto">
                  {availableLayerGroups.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      <p>No available layer groups</p>
                    </div>
                  ) : (
                    availableLayerGroups.map((group, index) => (
                      <div
                        key={group.id}
                        className={`p-4 border-b border-border cursor-pointer hover:bg-background transition-colors ${selectedAvailableIndex === index
                          ? "bg-primary/5 border-primary/20"
                          : ""
                          }`}
                        onClick={() => setSelectedAvailableIndex(index)}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {group.layer_group_name}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-muted text-foreground min-w-[48px]">
                            ID: {group.id}
                          </span>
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

                <div className="border-t border-border my-2"></div>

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
                <h4 className="font-medium text-foreground mb-3">
                  Selected Layer Groups ({selectedLayerGroups.length})
                </h4>
                <div className="border border-border rounded-lg bg-card min-h-[300px] max-h-[400px] overflow-y-auto">
                  {selectedLayerGroups.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      <p>No selected layer groups</p>
                    </div>
                  ) : (
                    selectedLayerGroups.map((group, index) => (
                      <div
                        key={group.id}
                        className={`p-4 border-b border-border cursor-pointer hover:bg-background transition-colors ${selectedSelectedIndex === index
                          ? "bg-green-50 border-green-200"
                          : ""
                          }`}
                        onClick={() => setSelectedSelectedIndex(index)}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {group.layer_group_name}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 min-w-[48px]">
                            ID: {group.id}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
      </div>
    </Modal>
  );
};

export default OrgLayerGroupsAccessModal;