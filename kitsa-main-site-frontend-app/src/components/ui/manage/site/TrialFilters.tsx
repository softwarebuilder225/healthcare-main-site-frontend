"use client";
import React, { useMemo } from "react";
import TextField from "@/components/ui/TextField";
import Autocomplete from "@/components/ui/Autocomplete";
import DateTimePicker from "@/components/ui/DateTimePicker";

export interface TrialFiltersState {
  nctId: string;
  conditions: Array<{ label: string; value: string }>;
  sponsors: Array<{ label: string; value: string }>;
  status: Array<{ label: string; value: string }>;
  phase: Array<{ label: string; value: string }>;
  studyType: Array<{ label: string; value: string }>;
  startDate: string;
}

interface TrialFiltersProps {
  filters: TrialFiltersState;
  onFilterChange: (filters: TrialFiltersState) => void;
  trials: any[];
}

export default function TrialFilters({
  filters,
  onFilterChange,
  trials,
}: TrialFiltersProps) {
  // Extract unique options from trials data
  const filterOptions = useMemo(() => {
    const conditions = new Set<string>();
    const sponsors = new Set<string>();
    const statuses = new Set<string>();
    const phases = new Set<string>();
    const studyTypes = new Set<string>();

    trials.forEach((trial) => {
      // Extract conditions
      if (trial.conditions) {
        trial.conditions.forEach((condition: any) => {
          const conditionName =
            typeof condition === "string" ? condition : condition.name;
          if (conditionName) conditions.add(conditionName);
        });
      }

      // Extract sponsors
      if (trial.sponsors) {
        trial.sponsors.forEach((sponsor: any) => {
          const sponsorName =
            typeof sponsor === "string" ? sponsor : sponsor.name;
          if (sponsorName) sponsors.add(sponsorName);
        });
      }

      // Extract status
      if (trial.recruitment_status) {
        statuses.add(trial.recruitment_status);
      }

      // Extract phase
      if (trial.phase) {
        phases.add(trial.phase);
      }

      // Extract study type
      if (trial.study_type) {
        studyTypes.add(trial.study_type);
      }
    });

    return {
      conditions: Array.from(conditions)
        .sort()
        .map((c) => ({ label: c, value: c })),
      sponsors: Array.from(sponsors)
        .sort()
        .map((s) => ({ label: s, value: s })),
      statuses: Array.from(statuses)
        .sort()
        .map((s) => ({ label: s, value: s })),
      phases: Array.from(phases)
        .sort()
        .map((p) => ({ label: p, value: p })),
      studyTypes: Array.from(studyTypes)
        .sort()
        .map((st) => ({ label: st, value: st })),
    };
  }, [trials]);

  const handleFilterChange = (key: keyof TrialFiltersState, value: any) => {
    onFilterChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="px-2.5 mb-4">
      {/* First Row: NCT ID and all dropdowns */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex-1 min-w-[150px]">
          <TextField
            variant="primary"
            type="text"
            value={filters.nctId}
            onChange={(e) => handleFilterChange("nctId", e.target.value)}
            placeholder="NCT ID..."
            className="h-[40px]"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Autocomplete
            isMulti
            options={filterOptions.conditions}
            value={filters.conditions}
            onChange={(selected) =>
              handleFilterChange("conditions", selected || [])
            }
            placeholder="Condition"
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Autocomplete
            isMulti
            options={filterOptions.sponsors}
            value={filters.sponsors}
            onChange={(selected) =>
              handleFilterChange("sponsors", selected || [])
            }
            placeholder="Sponsor"
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Autocomplete
            isMulti
            options={filterOptions.statuses}
            value={filters.status}
            onChange={(selected) =>
              handleFilterChange("status", selected || [])
            }
            placeholder="Status"
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Autocomplete
            isMulti
            options={filterOptions.phases}
            value={filters.phase}
            onChange={(selected) => handleFilterChange("phase", selected || [])}
            placeholder="Phase"
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Autocomplete
            isMulti
            options={filterOptions.studyTypes}
            value={filters.studyType}
            onChange={(selected) =>
              handleFilterChange("studyType", selected || [])
            }
            placeholder="Study Type"
            fullWidth
            menuPortalTarget={
              typeof document !== "undefined" ? document.body : null
            }
            styles={{
              menuPortal: (base: any) => ({ ...base, zIndex: 9999 }),
            }}
          />
        </div>
      </div>

      {/* Second Row: Start Date */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[150px]">
          <DateTimePicker
            value={filters.startDate}
            onChange={(date) => handleFilterChange("startDate", date || "")}
            placeholder="Start Date"
            dateOnly={true}
            className="h-[40px]"
          />
        </div>
      </div>
    </div>
  );
}
