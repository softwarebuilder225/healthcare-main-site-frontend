"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  adminGetIESplitDetails,
  adminUpdateIESplit,
  adminGenerateIESplit,
} from "@/app/api/kitsa-admin/ie";
import { Criteria, CriteriaOperation } from "@/types/ie";
import { weightOptions } from "@/constants/prescreening";
import NewCriteriaModal from "@/components/ui/ie/NewCriteriaModal";
// import { IESplitItem } from "@/types/ie";

export default function IESplitDashboard({
  params,
}: {
  params: { trial_id: string; version_id: number };
}) {
  const router = useRouter();
  const { trial_id, version_id } = params;

  // State management
  const [loading, setLoading] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [sourceCriteria, setSourceCriteria] = useState("");
  const [minAge, setMinAge] = useState<number | undefined>();
  const [maxAge, setMaxAge] = useState<number | undefined>();
  const [gender, setGender] = useState<string[]>([]);

  const [originalIESplitData, setOriginalIESplitData] = useState<Criteria[]>(
    []
  );
  const [ieSplitData, setIESplitData] = useState<Criteria[]>([]);
  const [operationsLog, setOperationsLog] = useState<CriteriaOperation[]>([]);

  const [activeTab, setActiveTab] = useState<
    "inclusion" | "exclusion" | string
  >("inclusion");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Fetch initial data
  useEffect(() => {
    fetchIESplitDetails();
  }, [trial_id, version_id]);

  const fetchIESplitDetails = async () => {
    try {
      setLoading(true);
      const { ie_source = {}, ie_split = {} } = await adminGetIESplitDetails(
        trial_id,
        version_id
      );

      setIESplitData(ie_split);
      setOriginalIESplitData(ie_split);
      setSourceCriteria(ie_source?.criteria || "");
      setMinAge(
        ie_source?.minimum_age ? parseInt(ie_source.minimum_age) : undefined
      );
      setMaxAge(
        ie_source?.maximum_age ? parseInt(ie_source.maximum_age) : undefined
      );
      setGender(ie_source?.gender?.split(", ") || []);
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to fetch IE split details");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);

    const newEntries = ieSplitData
      .filter((item) => item.isNew && item.criteria_text !== "")
      .map((item) => ({
        criteria_type: item.criteria_type,
        criteria_text: item.criteria_text,
        criteria_weight: item.criteria_weight,
        operation: "add" as const,
      }));

    const finalOutput = [...operationsLog, ...newEntries];

    if (finalOutput.length > 0) {
      try {
        await adminUpdateIESplit({
          trial_id,
          criteria: finalOutput,
        });

        showSuccessToast("Criteria saved successfully");
        setIESplitData((prev) =>
          prev.map((item) => (item.isNew ? { ...item, isNew: false } : item))
        );
        setOperationsLog([]);
        await fetchIESplitDetails();
      } catch (err: any) {
        showErrorToast(err?.message || "Failed to save criteria");
      } finally {
        setIsSaving(false);
      }
    } else {
      showErrorToast("No changes to save");
      setIsSaving(false);
    }
  };

  const handleSplit = async () => {
    if (ieSplitData && ieSplitData.length > 0) {
      setShowConfirmModal(true);
    } else {
      await handleConfirmSplit();
    }
  };

  const handleConfirmSplit = async () => {
    setIsSplitting(true);
    try {
      const { trial_criteria_split_data = [] } = await adminGenerateIESplit({
        trial_id,
        version_id,
        source_criteria: sourceCriteria,
        confirm: true,
      });

      setIESplitData(trial_criteria_split_data);
      showSuccessToast("Criteria split successfully");
    } catch (err: any) {
      showErrorToast(err?.message || "Failed to split criteria");
    } finally {
      setIsSplitting(false);
      setShowConfirmModal(false);
    }
  };

  const handleCriteriaWeightChange = (
    criteriaId: number,
    criteriaType: string,
    newWeight: string
  ) => {
    const originalItem = originalIESplitData.find(
      (original) =>
        original.criteria_id === criteriaId &&
        original.criteria_type === criteriaType
    );

    if (originalItem && originalItem.criteria_weight !== newWeight) {
      setOperationsLog((prev) => {
        const filtered = prev.filter(
          (op) =>
            !(
              op.criteria_id === criteriaId &&
              op.criteria_type === criteriaType &&
              op.operation === "update_weight"
            )
        );

        return [
          ...filtered,
          {
            criteria_type: criteriaType,
            criteria_id: criteriaId,
            criteria_weight: newWeight,
            operation: "update_weight" as const,
          },
        ];
      });
    }

    setIESplitData((prevItems) =>
      prevItems.map((prevItem) =>
        prevItem.criteria_id === criteriaId &&
        prevItem.criteria_type === criteriaType
          ? { ...prevItem, criteria_weight: newWeight }
          : prevItem
      )
    );
  };

  const handleCriteriaTextChange = (item: any, value: string) => {
    const originalItem = originalIESplitData.find(
      (original) =>
        original.criteria_id === item.criteria_id &&
        original.criteria_type === item.criteria_type
    );

    if (originalItem && originalItem.criteria_text !== value) {
      setOperationsLog((prev) => {
        const filtered = prev.filter(
          (op) =>
            !(
              op.criteria_id === item.criteria_id &&
              op.criteria_type === item.criteria_type &&
              op.operation === "update_text"
            )
        );

        return [
          ...filtered,
          {
            criteria_type: item.criteria_type,
            criteria_id: item.criteria_id,
            criteria_text: value,
            operation: "update_text" as const,
          },
        ];
      });
    }

    setIESplitData((prevItems) =>
      prevItems.map((prevItem) =>
        prevItem.criteria_id === item.criteria_id
          ? { ...prevItem, criteria_text: value }
          : prevItem
      )
    );
  };

  const handleDeleteCriterion = (item: any) => {
    setOperationsLog((prev) => [
      ...prev,
      {
        criteria_type: item.criteria_type,
        criteria_id: item.criteria_id,
        operation: "delete" as const,
      },
    ]);
    setIESplitData((prevItems) =>
      prevItems.filter((prevItem) => prevItem.criteria_id !== item.criteria_id)
    );
  };

  const handleAddCriterion = (type: string, weight: string, text: string) => {
    const maxId = ieSplitData?.reduce((max, item) => {
      const idNum = parseInt(item.criteria_id?.toString() || "0", 10);
      return isNaN(idNum) ? max : Math.max(max, idNum);
    }, 0);

    const newId = maxId + 1;

    const newCriterion: any = {
      criteria_type: type,
      criteria_id: newId,
      criteria_text: text,
      criteria_weight: weight,
      query_mapping_description: null,
      isNew: true,
    };

    setIESplitData((prevList) => [...prevList, newCriterion]);
    setShowAddModal(false);
  };

  const renderCriteriaList = () => {
    const filteredData = ieSplitData.filter(
      (item) => item.criteria_type === activeTab
    );

    if (filteredData.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No split criteria available yet. Click &quot;Split Criteria&quot; to
          generate.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-12 gap-2 font-semibold text-sm text-gray-700 mb-2">
          <div className="col-span-2">Weight</div>
          <div className="col-span-9">Criterion Text</div>
          <div className="col-span-1">Actions</div>
        </div>

        {filteredData.map((item, index) => (
          <div key={index} className="grid grid-cols-12 gap-2 items-start">
            <div className="col-span-2">
              <select
                value={item.criteria_weight || ""}
                onChange={(e) =>
                  handleCriteriaWeightChange(
                    item.criteria_id!,
                    item.criteria_type,
                    e.target.value
                  )
                }
              >
                <option value={""}>None</option>
                {weightOptions.map((weight, idx) => (
                  <option key={idx} value={weight.id}>
                    {weight.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-9">
              <textarea
                value={item.criteria_text || ""}
                onChange={(e) => handleCriteriaTextChange(item, e.target.value)}
                rows={3}
                className="w-full"
              />
            </div>
            <div className="col-span-1 flex justify-center items-start pt-2">
              <button
                onClick={() => handleDeleteCriterion(item)}
                className="text-red-500 hover:text-red-700"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const tabs = [
    {
      label: `Inclusion (${
        ieSplitData.filter((item) => item.criteria_type === "inclusion").length
      })`,
      value: "inclusion",
    },
    {
      label: `Exclusion (${
        ieSplitData.filter((item) => item.criteria_type === "exclusion").length
      })`,
      value: "exclusion",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-medium text-gray-800">
            {trial_id} - IE Split
          </h2>
        </div>
        <div className="flex gap-3">
          <Button
            variant="tertiary"
            size="small"
            onClick={handleSave}
            startIcon={isSaving ? <SaveOutlined /> : null}
            title="Save"
          />
          <Button
            variant="secondary"
            size="small"
            onClick={handleSplit}
            startIcon={isSplitting && !showConfirmModal && <LoadingOutlined />}
            disabled={!sourceCriteria || isSplitting}
            title="Split Criteria"
          />
        </div>
      </div>

      <MainCard>
        <div className="grid grid-cols-2 gap-8">
          {/* Left Column - Source Criteria */}
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4">Source Criteria</h2>

              {/* Demographics */}
              <div className="space-y-4 mb-6">
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Min Age:</label>
                    <input
                      type="number"
                      value={minAge?.toString() || ""}
                      onChange={(e) => setMinAge(parseInt(e.target.value))}
                      min={0}
                      max={maxAge || 120}
                      className="w-20"
                      disabled
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Max Age:</label>
                    <input
                      type="number"
                      value={maxAge?.toString() || ""}
                      onChange={(e) => setMaxAge(parseInt(e.target.value))}
                      min={minAge || 0}
                      max={120}
                      className="w-20"
                      disabled
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  {["Male", "Female", "Other"].map((item) => (
                    <Checkbox
                      key={item}
                      label={item}
                      checked={gender?.includes(item.toUpperCase())}
                      onChange={() => {}}
                      disabled
                    />
                  ))}
                </div>
              </div>

              {/* Criteria Text */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Enter Criteria Text
                </label>
                <textarea
                  value={sourceCriteria}
                  onChange={(e) => setSourceCriteria(e.target.value)}
                  rows={10}
                  className="w-full"
                  placeholder="Enter eligibility criteria..."
                />
              </div>
            </div>
          </div>

          {/* Right Column - Split Criteria */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Split Criteria</h2>
              <Button
                variant="tertiary"
                size="small"
                onClick={() => setShowAddModal(true)}
                startIcon={<PlusOutlined />}
                title="Add Criteria"
              />
            </div>

            <div className="max-h-[600px] overflow-y-auto">
              <div className="flex">
                {tabs.map((tab) => (
                  <button
                    key={tab.value}
                    className={`py-3 px-4 mr-2 text-base ${
                      activeTab === tab.value
                        ? "bg-primary text-white rounded-t-md"
                        : "bg-gray-100 text-website-400 rounded-t-md"
                    }`}
                    onClick={() => setActiveTab(tab.value)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div>{renderCriteriaList()}</div>
            </div>
          </div>
        </div>
      </MainCard>
      <NewCriteriaModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
        }}
        onAdd={handleAddCriterion}
      />

      {/* Confirm Split Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        loading={isSplitting}
        title="Confirmation"
        description="Are you sure you want to split this source criteria again? This will replace existing split criteria."
        onConfirm={handleConfirmSplit}
      />
    </div>
  );
}
