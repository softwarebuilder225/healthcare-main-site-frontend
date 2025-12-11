"use client";
import React from "react";
import { CloseOutlined } from "@ant-design/icons";
import { TrialFiltersState } from "./TrialFilters";

interface TrialFilterChipsProps {
  filters: TrialFiltersState;
  onRemoveFilter: (key: keyof TrialFiltersState) => void;
}

export default function TrialFilterChips({
  filters,
  onRemoveFilter,
}: TrialFilterChipsProps) {
  const hasActiveFilters =
    filters.nctId ||
    filters.conditions.length > 0 ||
    filters.sponsors.length > 0 ||
    filters.status.length > 0 ||
    filters.phase.length > 0 ||
    filters.studyType.length > 0 ||
    filters.startDate;

  if (!hasActiveFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 px-2.5">
      {filters.nctId && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          NCT ID: {filters.nctId}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("nctId")}
            type="button"
            aria-label="Remove NCT ID filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.conditions.length > 0 && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Condition: {filters.conditions.map((c) => c.label).join(", ")}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("conditions")}
            type="button"
            aria-label="Remove Condition filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.sponsors.length > 0 && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Sponsor: {filters.sponsors.map((s) => s.label).join(", ")}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("sponsors")}
            type="button"
            aria-label="Remove Sponsor filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.status.length > 0 && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Status: {filters.status.map((s) => s.label).join(", ")}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("status")}
            type="button"
            aria-label="Remove Status filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.phase.length > 0 && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Phase: {filters.phase.map((p) => p.label).join(", ")}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("phase")}
            type="button"
            aria-label="Remove Phase filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.studyType.length > 0 && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Study Type: {filters.studyType.map((st) => st.label).join(", ")}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("studyType")}
            type="button"
            aria-label="Remove Study Type filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}

      {filters.startDate && (
        <span className="flex items-center gap-2 bg-[#F6F6F6] text-[#212121] text-[0.75rem] rounded-[24px] px-[10px] py-[5px]">
          Start Date: {new Date(filters.startDate).toLocaleDateString()}
          <button
            className="ml-1 text-gray-400 hover:text-red-500 focus:outline-none"
            onClick={() => onRemoveFilter("startDate")}
            type="button"
            aria-label="Remove Start Date filter"
          >
            <CloseOutlined style={{ fontSize: "9px", color: "#212121" }} />
          </button>
        </span>
      )}
    </div>
  );
}
