import React from "react";

import { EditOutlined } from "@ant-design/icons";

import MainCard from "@/components/ui/MainCard";
import TextField from "@/components/ui/TextField";

import VerifiedDropdown from "@/components/ui/prescreening/details/modal/VerifiedDropdown";
import { SimpleCriteria } from "@/types/smartmatch";
import { AutocompleteOption } from "@/types/pipelines";

interface SmartMatchSimpleCriteriaCardProps {
  name: string;
  criteria: SimpleCriteria;
  evaluationOptions: AutocompleteOption[];
  verifiedStatus: string;
  onChangeVerifiedStatus: (status: string) => void;
  notes: string;
  onChangeNotes: (notes: string) => void;
  editableNotes: boolean;
  onChangeEditableNotes: (editable: boolean) => void;
}
export default function SmartMatchSimpleCriteriaCard({
  name,
  criteria,
  evaluationOptions,
  verifiedStatus,
  onChangeVerifiedStatus,
  notes,
  onChangeNotes,
  editableNotes,
  onChangeEditableNotes,
}: SmartMatchSimpleCriteriaCardProps) {
  return (
    <MainCard className="my-1 p-[20px]" border={true}>
      <div className="flex">
        <div className="w-[20.83%] flex items-center">
          <span className="text-sm font-medium">
            {name
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
            : {criteria.criteria_text}
          </span>
        </div>

        <div className="w-[25%] flex items-center">
          <span className="text-sm">
            {criteria?.match_reference}
            {criteria?.match_reference && criteria?.match_detail && ": "}
            {criteria?.match_detail}
          </span>
        </div>

        <div className="w-[20.83%] flex items-center">
          <VerifiedDropdown
            initialValue={
              criteria?.verified && criteria?.verified !== "not-verified"
                ? criteria?.verified
                : criteria?.match
            }
            value={verifiedStatus}
            onChange={(newValue: string) => onChangeVerifiedStatus(newValue)}
            evaluationOptions={evaluationOptions}
            isExclusion={false}
          />
        </div>

        <div className="w-[33.34%]">
          <div className="relative py-2">
            <button
              className="absolute right-[-5px] top-2 z-10"
              onClick={() => {
                onChangeEditableNotes(true);
              }}
            >
              <EditOutlined />
            </button>
            <TextField
              fullWidth
              multiple
              label="Notes"
              rows={2}
              value={notes}
              onChange={(e) => onChangeNotes(e.target.value)}
              className={editableNotes ? "bg-background" : "bg-transparent"}
            />
          </div>
        </div>
      </div>
    </MainCard>
  );
}
