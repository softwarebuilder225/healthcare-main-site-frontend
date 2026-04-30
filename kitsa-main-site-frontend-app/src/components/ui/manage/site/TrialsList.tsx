"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";

import { components as ReactSelectComponents } from "react-select";

import MainCard from "@/components/ui/MainCard";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import Spin from "@/components/ui/Spin";
import Select from "@/components/ui/Select";
import TrialSearchAutocomplete from "@/components/ui/manage/site/TrialSearchAutocomplete";

interface Trial {
  id?: string | number;
  trial_id?: number;
  nct_id: string;
  brief_title?: string;
  recruitment_status?: string;
  is_visible?: boolean;
  conditions?: any[];
  sponsors?: any[];
  phase?: string;
  start_date?: string;
  completion_date?: string;
  study_type?: string;
}

interface TrialsListProps {
  trials: Trial[];
  isLoading: boolean;
  profileId?: string | string[];
  getTrialHref?: (nctId: string) => string;
  linkTarget?: "_blank" | "_self";
  linkRel?: string;
  onToggleVisibility?: (trial: Trial) => Promise<void>;
  onUpdateRecruitmentStatus?: (
    trial: Trial,
    recruitmentStatus: string
  ) => Promise<void>;
  onAddTrial?: (nctId: string) => Promise<void>;
  className?: string;
  showVisibilityToggle?: boolean;
  updatingTrialStatus?: string | null; // nct_id of the trial whose recruitment status is being updated
  togglingVisibilityNctId?: string | null; // nct_id of the trial whose visibility toggle is being updated
}

// Recruitment status enum values (backend expects these)
// Display labels match StatusDisplayManager mappings
const RECRUITMENT_STATUS_OPTIONS = [
  { value: "RECRUITING", label: "Recruiting" },
  { value: "NOT_YET_RECRUITING", label: "Not Yet Recruiting" },
  { value: "ACTIVE_NOT_RECRUITING", label: "Active, Not Recruiting" },
  { value: "ENROLLING_BY_INVITATION", label: "Enrolling by Invitation" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "TERMINATED", label: "Terminated" },
  { value: "COMPLETED", label: "Completed" },
  { value: "WITHDRAWN", label: "Withdrawn" },
  { value: "AVAILABLE", label: "Available" },
];

// Helper function to convert display text to enum value
const getStatusEnumFromDisplay = (displayText: string): string | null => {
  const option = RECRUITMENT_STATUS_OPTIONS.find(
    (opt) => opt.label === displayText
  );
  return option ? option.value : null;
};

// Helper function to convert enum value to display text
const getDisplayFromStatusEnum = (enumValue: string): string => {
  const option = RECRUITMENT_STATUS_OPTIONS.find(
    (opt) => opt.value === enumValue
  );
  if (option) return option.label;

  // Fallback: try to convert enum format to display (e.g., "NOT_YET_RECRUITING" -> "Not Yet Recruiting")
  if (enumValue && typeof enumValue === "string") {
    return enumValue
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  }

  return enumValue || "";
};

export default function TrialsList({
  trials,
  isLoading,
  profileId,
  getTrialHref,
  linkTarget = "_blank",
  linkRel,
  onToggleVisibility,
  onUpdateRecruitmentStatus,
  onAddTrial,
  className = "",
  showVisibilityToggle = true,
  updatingTrialStatus = null,
  togglingVisibilityNctId = null,
}: TrialsListProps) {
  // Optimistic UI: track the value the user just selected before the API resolves
  const [pendingStatuses, setPendingStatuses] = useState<Record<string, string>>({});
  // Optimistic UI: track the visibility the user just toggled before the API resolves
  const [pendingVisibility, setPendingVisibility] = useState<Record<string, boolean>>({});

  const handleStatusChange = (trial: Trial, selected: any) => {
    if (!onUpdateRecruitmentStatus || !selected?.value) return;
    // Immediately show the newly selected value while the API request is in flight
    setPendingStatuses((prev) => ({ ...prev, [trial.nct_id]: selected.value }));
    onUpdateRecruitmentStatus(trial, selected.value);
  };

  const handleToggleChange = (trial: Trial) => {
    if (!onToggleVisibility) return;
    // Optimistically flip the toggle immediately
    setPendingVisibility((prev) => ({ ...prev, [trial.nct_id]: !trial.is_visible }));
    onToggleVisibility(trial);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spin size="large" />
      </div>
    );
  }

  if (trials.length === 0) {
    return (
      <MainCard className="p-6 bg-white" border={true}>
        <p className="text-sm text-muted-foreground text-center py-8">
          No trials found
        </p>
      </MainCard>
    );
  }

  return (
    <MainCard className={`p-6 bg-white ${className}`} border={true}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-[#212121]">
            Clinical Trials
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {trials.length} trial{trials.length !== 1 ? "s" : ""} associated
          </p>
        </div>
        {profileId && onAddTrial && (
          <div className="flex-shrink-0">
            <TrialSearchAutocomplete
              onTrialSelect={onAddTrial}
              placeholder="Add Trial"
              className="w-[380px]"
              minSearchLength={3}
              debounceMs={300}
            />
          </div>
        )}
      </div>

      <div className="space-y-0">
        {trials.map((trial) => {
          const trialTitle = trial.brief_title || "No title available";
          const currentStatus = trial.recruitment_status || "";
          // While the API is in flight, show the value the user just picked
          const displayStatus =
            updatingTrialStatus === trial.nct_id && pendingStatuses[trial.nct_id]
              ? pendingStatuses[trial.nct_id]
              : currentStatus;

          const trialHref = getTrialHref
            ? getTrialHref(trial.nct_id)
            : `/l?t=${trial.nct_id}`;

          return (
            <div
              key={trial.nct_id}
              className="flex items-center gap-4 py-4 px-2 hover:bg-background transition-colors rounded-xl"
            >
              <div className="flex-shrink-0">
                {getTrialHref ? (
                  <Link
                    href={trialHref}
                    target={linkTarget}
                    rel={linkRel}
                    className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <FileText size={20} className="text-primary" />
                  </Link>
                ) : (
                  <a
                    href={trialHref}
                    rel={linkRel}
                    className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <FileText size={20} className="text-primary" />
                  </a>
                )}
              </div>

              {/* Trial ID and Title */}
              <div className="flex-1 min-w-0">
                {getTrialHref ? (
                  <Link
                    href={trialHref}
                    target={linkTarget}
                    rel={linkRel}
                    className="text-base font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {trial.nct_id}
                  </Link>
                ) : (
                  <a
                    href={trialHref}
                    rel={linkRel}
                    className="text-base font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {trial.nct_id}
                  </a>
                )}
                {/* Trial Title */}
                <div className="flex-1 min-w-0 mt-1">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {trialTitle}
                  </p>
                </div>
              </div>

              {/* Recruitment Status Dropdown */}
              <div className="flex-shrink-0 w-48 relative">
                <Select
                  value={
                    displayStatus
                      ? (() => {
                        // Try to find by enum value first
                        let option = RECRUITMENT_STATUS_OPTIONS.find(
                          (opt) => opt.value === displayStatus
                        );
                        // If not found, try to find by display text (for backward compatibility)
                        if (!option) {
                          const enumValue =
                            getStatusEnumFromDisplay(displayStatus);
                          if (enumValue) {
                            option = RECRUITMENT_STATUS_OPTIONS.find(
                              (opt) => opt.value === enumValue
                            );
                          }
                        }
                        // Fallback: create option from current status
                        return (
                          option || {
                            value: displayStatus,
                            label: getDisplayFromStatusEnum(displayStatus),
                          }
                        );
                      })()
                      : null
                  }
                  onChange={(selected: any) =>
                    handleStatusChange(trial, selected)
                  }
                  options={RECRUITMENT_STATUS_OPTIONS}
                  placeholder="Select status"
                  isSearchable={false}
                  isDisabled={updatingTrialStatus === trial.nct_id}
                  components={{
                    DropdownIndicator: (props: any) =>
                      updatingTrialStatus === trial.nct_id ? (
                        <div className="flex items-center justify-center px-2">
                          <Spin size="small" color="#6b7280" />
                        </div>
                      ) : (
                        <ReactSelectComponents.DropdownIndicator {...props} />
                      ),
                  }}
                  styles={{
                    control: (provided: any, state: any) => ({
                      ...provided,
                      minHeight: "36px",
                      fontSize: "14px",
                      borderRadius: "10px",
                      borderColor: state.isFocused
                        ? "#3b82f6"
                        : state.isDisabled
                        ? "#d1d5db"
                        : "#e5e7eb",
                      backgroundColor: state.isDisabled ? "#f9fafb" : "white",
                      "&:hover": {
                        borderColor: state.isFocused
                          ? "#3b82f6"
                          : state.isDisabled
                          ? "#d1d5db"
                          : "#e5e7eb",
                      },
                    }),
                  }}
                  menuPortalTarget={
                    typeof document !== "undefined" ? document.body : undefined
                  }
                  menuPosition="fixed"
                />
              </div>

              {/* Visibility Toggle */}
              {showVisibilityToggle && (
                <div className="flex-shrink-0">
                  <ToggleSwitch
                    checked={
                      togglingVisibilityNctId === trial.nct_id &&
                      pendingVisibility[trial.nct_id] !== undefined
                        ? pendingVisibility[trial.nct_id]
                        : trial.is_visible !== false
                    }
                    onChange={() => handleToggleChange(trial)}
                    disabled={
                      !onToggleVisibility ||
                      updatingTrialStatus === trial.nct_id ||
                      togglingVisibilityNctId === trial.nct_id
                    }
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </MainCard>
  );
}
