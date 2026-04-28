"use client";

import React, { useEffect, useState } from "react";
import { LoadingOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";

import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import MainCard from "@/components/ui/MainCard";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  adminGetIESplitDetails,
  adminUpdateIESplit,
  adminGenerateIESplit,
} from "@/app/api/kitsa-admin/ie";
import { Criteria, CriteriaOperation } from "@/types/ie";
import NewCriteriaModal from "@/components/ui/ie/NewCriteriaModal";
import { useIESourceChat } from "@/hooks/ieSocketProvider";
import { useAuth } from "@/components/contexts/AuthContext";
import WeightSelector from "@/components/ui/ie/WeightSelector";
import CriteriaHeaderWithStages, {
  TrialInfoSimple,
} from "@/components/ui/ie/CriteriaHeaderWithStages";

export default function IESplitDashboard({
  params,
}: {
  params: { trial_id: number };
}) {
  const { trial_id } = params;
  const { logout } = useAuth();

  // State management
  const [loading, setLoading] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [sourceCriteria, setSourceCriteria] = useState("");
  const [trialInfoSimple, setTrialInfoSimple] =
    useState<TrialInfoSimple | null>(null);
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
  }, [trial_id]);

  const fetchIESplitDetails = async () => {
    try {
      setLoading(true);
      const { ie_source = {}, ie_split = {} } = await adminGetIESplitDetails(
        trial_id
      );

      setIESplitData(ie_split);
      setOriginalIESplitData(ie_split);
      setSourceCriteria(ie_source?.criteria || "");
      setTrialInfoSimple({
        trial_identifier: ie_source?.trial_id,
        split_yn: ie_source?.split_yn,
        query_mapped_yn: ie_source?.query_mapped_yn,
        tags: ie_source?.tags || [],
        notes: ie_source?.notes || null,
      });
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

  // Unified WebSocket connection for IE processing
  const webSocket = useIESourceChat(trial_id, {
    onError: (message: string) => {
      console.error(message);
      setIsSplitting(false);
    },
    onExpiredToken: () => {
      logout();
    },
    onProcessingStart: () => {
      setIsSplitting(true);
    },
    onProcessingComplete: () => {
      setIsSplitting(false);
    },
    onDataReceived: (msg: string) => {
      try {
        const parsed = typeof msg === "string" ? JSON.parse(msg) : msg;
        const { trial_criteria_split_data } = parsed;
        if (trial_criteria_split_data) {
          setIESplitData(trial_criteria_split_data);
          setIsSplitting(false);
          setShowConfirmModal(false);
        }
      } catch (error) {
        console.error("Failed to parse IE split data:", error);
        setIsSplitting(false);
      }
    },
    onProgress: (payload) => {
      console.log("IE Split Progress:", payload);
    },
  });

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
      // await handleConfirmSplit();
      handleConfirmSplitWebsocket();
    }
  };

  const handleConfirmSplitWebsocket = async () => {
    setIsSplitting(true);
    webSocket.sendIESplit(sourceCriteria, true);
  };

  const handleConfirmSplit = async () => {
    setIsSplitting(true);
    try {
      const { trial_criteria_split_data = [] } = await adminGenerateIESplit({
        trial_id,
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
        <div className="text-center py-12 text-muted-foreground text-sm">
          No split criteria available yet. Click &quot;Split Criteria&quot; to
          generate.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-12 gap-3 text-xs font-semibold text-foreground pb-2 border-b border-border">
          <div className="col-span-2">Weights</div>
          <div className="col-span-9">Criterion Text</div>
          <div className="col-span-1 text-center">Actions</div>
        </div>

        {filteredData.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-12 gap-3 items-start py-2 border-b border-border hover:bg-background transition-colors"
          >
            <div className="col-span-2">
              <WeightSelector
                value={item.criteria_weight || ""}
                onChange={(newWeight) =>
                  handleCriteriaWeightChange(
                    item.criteria_id!,
                    item.criteria_type,
                    newWeight
                  )
                }
              />
            </div>
            <div className="col-span-9">
              <TextField
                value={item.criteria_text || ""}
                onChange={(e) => handleCriteriaTextChange(item, e.target.value)}
                multiple
                className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                placeholder="Enter criterion text..."
              />
            </div>
            <div className="col-span-1 flex justify-center items-start pt-2">
              <button
                onClick={() => handleDeleteCriterion(item)}
                className="text-red-500 hover:text-red-700 transition-colors p-1 hover:bg-red-50 rounded"
                title="Delete criterion"
              >
                <svg
                  className="w-4 h-4"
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
      label: "Inclusion",
      value: "inclusion",
      count: ieSplitData.filter((item) => item.criteria_type === "inclusion")
        .length,
    },
    {
      label: "Exclusion",
      value: "exclusion",
      count: ieSplitData.filter((item) => item.criteria_type === "exclusion")
        .length,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 p-6">
      <CriteriaHeaderWithStages
        trialId={trial_id}
        trialIdentifier={
          trialInfoSimple ? trialInfoSimple.trial_identifier : null
        }
        currentStage="split"
        split_yn={trialInfoSimple ? trialInfoSimple.split_yn : false}
        query_mapped_yn={
          trialInfoSimple ? trialInfoSimple.query_mapped_yn : false
        }
        tags={trialInfoSimple ? trialInfoSimple.tags : []}
        actions={
          <>
            <Button
              variant="tertiary"
              size="small"
              onClick={handleSave}
              startIcon={isSaving ? <LoadingOutlined /> : <SaveOutlined />}
              disabled={isSaving}
              title="Save"
            />
            <Button
              variant="secondary"
              size="small"
              onClick={handleSplit}
              startIcon={
                isSplitting && !showConfirmModal ? <LoadingOutlined /> : null
              }
              disabled={!sourceCriteria || isSplitting}
              title="Split Criteria"
            />
          </>
        }
      />

      <MainCard>
        <div className="grid grid-cols-2 gap-6">
          {/* Left Column - Source Criteria */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground mb-3">
              Source Criteria
            </h2>

            {/* Demographics - Age and Gender in same row */}
            <div className="flex items-center gap-6 pb-4 border-b border-border">
              {/* Age inputs */}
              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-foreground whitespace-nowrap">
                  Min Age:
                </label>
                <input
                  type="number"
                  value={minAge?.toString() || ""}
                  onChange={(e) => setMinAge(parseInt(e.target.value))}
                  min={0}
                  max={maxAge || 120}
                  className="w-16 px-2 py-1 text-sm border border-border rounded focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  disabled
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-foreground whitespace-nowrap">
                  Max Age:
                </label>
                <input
                  type="number"
                  value={maxAge?.toString() || ""}
                  onChange={(e) => setMaxAge(parseInt(e.target.value))}
                  min={minAge || 0}
                  max={120}
                  className="w-16 px-2 py-1 text-sm border border-border rounded focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                  disabled
                />
              </div>

              {/* Gender checkboxes */}
              <div className="flex items-center gap-3 ml-4">
                {["Male", "Female", "Other"].map((item) => (
                  <label
                    key={item}
                    className="flex items-center gap-1.5 cursor-not-allowed"
                  >
                    <input
                      type="checkbox"
                      checked={gender?.includes(item.toUpperCase())}
                      onChange={() => {}}
                      disabled
                      className="w-4 h-4 rounded focus:ring-orange-500 disabled:opacity-100 accent-orange-500"
                      style={{
                        accentColor: gender?.includes(item.toUpperCase())
                          ? "#f97316"
                          : "#d1d5db",
                      }}
                    />
                    <span className="text-xs font-medium text-foreground">
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Criteria Text */}
            <div className="pt-2">
              <label className="block text-xs font-medium text-foreground mb-2">
                Enter Criteria Text
              </label>
              <textarea
                value={sourceCriteria}
                onChange={(e) => setSourceCriteria(e.target.value)}
                rows={18}
                className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                placeholder="Enter eligibility criteria..."
              />
            </div>
          </div>

          {/* Right Column - Split Criteria */}
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-sm font-semibold text-foreground">
                Splitted Criteria
              </h2>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary border border-primary rounded hover:bg-primary/5 transition-colors"
              >
                <PlusOutlined className="text-xs" />
                Add Criteria
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
              <div className="flex gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.value}
                    className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                      activeTab === tab.value
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => setActiveTab(tab.value)}
                  >
                    {tab.label} ({tab.count})
                    {activeTab === tab.value && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Criteria List */}
            <div className="max-h-[550px] overflow-y-auto pr-2">
              {renderCriteriaList()}
            </div>
          </div>
        </div>
      </MainCard>

      {/* Modals */}
      <NewCriteriaModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddCriterion}
      />

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        loading={isSplitting}
        title="Confirmation"
        description="Are you sure you want to split this source criteria again? This will replace existing split criteria."
        // onConfirm={handleConfirmSplit}
        onConfirm={handleConfirmSplitWebsocket}
      />
    </div>
  );
}
