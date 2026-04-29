"use client";

import React, { useState, useRef, useEffect } from "react";
import { DownOutlined } from "@ant-design/icons";
import Chip from "@/components/ui/Chip";
import { AutocompleteOption } from "@/types/pipelines";

interface VerifiedDropdownProps {
  initialValue?: string;
  value?: string;
  onChange: (value: string) => void;
  evaluationOptions?: AutocompleteOption[];
  isExclusion?: boolean;
}

const VerifiedDropdown: React.FC<VerifiedDropdownProps> = ({
  initialValue,
  value,
  onChange,
  evaluationOptions = [],
  isExclusion = false,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hasBeenModified, setHasBeenModified] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    { value: "met", label: "Met" },
    { value: "unmet", label: "Unmet" },
    { value: "undetermined", label: "Undetermined" },
    { value: "not-verified", label: "Not Verified" },
  ];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleClose = () => {
    setIsDropdownOpen(false);
  };

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setHasBeenModified(true);
    handleClose();
  };

  const getEvaluationLabelByValue = (value: string) => {
    const option = evaluationOptions.find((option) => option.value === value);
    return option ? option.label : "";
  };

  const getLabelByValue = (value: string) => {
    const option = options.find((option) => option.value === value);
    return option ? option.label : "";
  };

  const getItemColor = (value: string) => {
    if (isExclusion) {
      switch (value) {
        case "met":
          return "bg-red-500 text-white";
        case "unmet":
          return "bg-green-500 text-white";
        case "unprocessed":
          return "bg-primary text-white";
        case "undetermined":
          return "bg-amber-500 text-white";
        default:
          return "bg-muted-foreground text-background";
      }
    } else {
      switch (value) {
        case "met":
          return "bg-green-500 text-white";
        case "unmet":
          return "bg-red-500 text-white";
        case "unprocessed":
          return "bg-primary text-white";
        case "undetermined":
          return "bg-amber-500 text-white";
        default:
          return "bg-green-500 text-white";
      }
    }
  };

  const getMenuItemColor = (value: string) => {
    if (isExclusion) {
      switch (value) {
        case "met":
          return "text-red-500";
        case "unmet":
          return "text-green-500";
        case "unprocessed":
          return "text-primary";
        case "undetermined":
          return "text-amber-500";
        default:
          return "text-muted-foreground";
      }
    } else {
      switch (value) {
        case "met":
          return "text-green-500";
        case "unmet":
          return "text-red-500";
        case "unprocessed":
          return "text-primary";
        case "undetermined":
          return "text-amber-500";
        default:
          return "text-muted-foreground";
      }
    }
  };

  const currentValue = hasBeenModified ? value : initialValue;
  const currentLabel = hasBeenModified
    ? getLabelByValue(value || "")
    : getEvaluationLabelByValue(initialValue || "");

  return (
    <div ref={dropdownRef} className="relative">
      {/* Chip Button */}
      <div onClick={handleClick} className="cursor-pointer">
        <Chip
          label={
            <div className="flex items-center justify-center gap-1">
              {currentLabel}
              <DownOutlined style={{ color: "white", fontSize: "8px" }} />
            </div>
          }
          className={`w-[120px] rounded-[24px] ${getItemColor(
            currentValue || ""
          )}`}
          status={currentValue || ""}
        />
      </div>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute top-full left-0 mt-1 w-32 bg-card border border-border rounded-lg shadow-lg z-50">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={`w-full px-3 py-2 text-left text-sm hover:bg-background transition-colors ${getMenuItemColor(
                option.value
              )}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default VerifiedDropdown;
