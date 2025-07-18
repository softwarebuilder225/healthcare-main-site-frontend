"use client";
import React, { useRef } from "react";
import CreatableAutocomplete from "@/components/ui/CreatableAutocomplete";

interface TagInputProps {
  tags: string[];
  updateTags: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
}

const TagInput: React.FC<TagInputProps> = ({
  tags,
  updateTags,
  placeholder = "Enter value...",
  className = "",
}) => {
  const inputRef = useRef<any>(null);

  // Convert tags array to options format expected by CreatableAutocomplete
  const options = tags.map((tag) => ({ value: tag, label: tag }));

  // Handle value change from CreatableAutocomplete
  const handleChange = (newValue: any) => {
    if (newValue) {
      // Extract string values from the selected options
      const newTags = Array.isArray(newValue)
        ? newValue.map((item: any) => item.value || item)
        : [newValue.value || newValue];
      updateTags(newTags);
    } else {
      updateTags([]);
    }
  };

  // Convert current tags to the format expected by CreatableAutocomplete
  const currentValue = tags.map((tag) => ({ value: tag, label: tag }));

  return (
    <div className={`w-full ${className}`}>
      <CreatableAutocomplete
        ref={inputRef}
        fullWidth={true}
        isMulti={true}
        options={options}
        value={currentValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="min-h-[41.13px]"
      />
    </div>
  );
};

export default TagInput;
