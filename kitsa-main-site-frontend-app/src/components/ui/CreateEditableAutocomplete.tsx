import React, { forwardRef, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { twMerge } from "tailwind-merge";
import { PlusOutlined } from "@ant-design/icons";

interface CreateEditableAutocompleteProps {
  className?: string;
  label?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  isMulti?: boolean;
  options: Array<{ value: string; label: string }>;
  value?: any;
  onChange?: (value: any) => void;
  placeholder?: string;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  onInputChange?: (inputValue: string) => void;
  inputValue?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  hideCreateLabel?: boolean;
  // Any other react-select props can be added as needed
}

const baseStyles = {
  control: (provided: any, state: any) => ({
    ...provided,
    minHeight: "41.13px",
    borderRadius: "10px",
    borderColor: state.isFocused ? "#1677ff" : "#D1D5DB",
    boxShadow: state.isFocused ? "0 0 0 1.5px #1677ff" : provided.boxShadow,
    "&:hover": {
      borderColor: "#1677ff",
    },
    backgroundColor: state.isDisabled ? "#f4f4f5" : "#fff",
    cursor: "pointer",
  }),
  multiValue: (provided: any) => ({
    ...provided,
    backgroundColor: "#e6f7ff",
    border: "1px solid #91d5ff",
    borderRadius: "6px",
    padding: "2px 6px",
    display: "flex",
    alignItems: "center",
    margin: "2px 4px 2px 0",
    minHeight: "26px",
    height: "26px",
  }),
  multiValueLabel: (provided: any) => ({
    ...provided,
    color: "#0050b3",
    fontWeight: 500,
    fontSize: "0.875rem",
    padding: "2px 4px",
    lineHeight: 1.2,
    display: "flex",
    alignItems: "center",
  }),
  multiValueRemove: (provided: any) => ({
    ...provided,
    background: "transparent",
    borderRadius: "4px",
    color: "#0050b3",
    fontSize: "14px",
    margin: "0 0 0 4px",
    cursor: "pointer",
    padding: "2px 4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "18px",
    width: "18px",
    minWidth: "18px",
    transition: "all 0.2s",
    ":hover": {
      backgroundColor: "#bae7ff",
      color: "#003a8c",
    },
  }),
  clearIndicator: (provided: any) => ({
    ...provided,
    display: "none",
  }),
  input: (provided: any) => ({
    ...provided,
    padding: "0 !important",
    margin: "0 !important",
    fontSize: "14px",
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: "6px 12px",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    color: state.isSelected ? "#1677ff" : "#262626",
    backgroundColor: state.isSelected
      ? "#e6f7ff"
      : state.isFocused
        ? "#f5f5f5"
        : "#fff",
    fontWeight: state.isSelected ? 600 : 400,
    borderRadius: "6px",
    padding: "10px 12px",
    cursor: "pointer",
    margin: "2px 0",
    transition: "all 0.15s",
    "&:active": {
      backgroundColor: "#d4e9ff",
    },
  }),
  menu: (provided: any, state: any) => ({
    ...provided,
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    border: "1px solid #e8e8e8",
    zIndex: 20,
    marginTop: "4px",
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "6px",
    maxHeight: "300px",
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: "#bfbfbf",
    fontSize: "14px",
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: "#262626",
    fontSize: "14px",
  }),
};

const formatCreateLabel = (inputValue: string) => (
  <div className="flex items-center gap-2 py-1">
    <div className="flex items-center justify-center w-6 h-6 bg-primary/5 rounded-full">
      <PlusOutlined className="text-primary text-xs" />
    </div>
    <div className="flex flex-col">
      <span className="text-sm font-medium text-foreground">
        Create "{inputValue}"
      </span>
      <span className="text-xs text-muted-foreground">
        Add as a new activity type
      </span>
    </div>
  </div>
);

const NoOptionsMessage = (props: any) => {
  const { inputValue } = props.selectProps;

  if (!inputValue) {
    return (
      <div className="px-3 py-4 text-center text-muted-foreground text-sm">
        Start typing to create a new activity type
      </div>
    );
  }

  return null;
};

const CreateEditableAutocomplete = forwardRef<any, CreateEditableAutocompleteProps>(
  (
    {
      className = "",
      label,
      error = false,
      helperText,
      fullWidth = false,
      isMulti = false,
      options,
      value,
      onChange,
      placeholder,
      onKeyDown,
      onInputChange,
      inputValue,
      isClearable = true,
      isSearchable = true,
      hideCreateLabel = false,
      ...otherProps
    },
    ref
  ) => {
    const [menuIsOpen, setMenuIsOpen] = useState<boolean | undefined>(undefined);

    const [internalInput, setInternalInput] = useState<string>("");

    const effectiveInputValue =
      inputValue !== undefined ? inputValue : internalInput;

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label className="block text-sm font-medium text-foreground mb-2">
            {label}
          </label>
        )}
        <CreatableSelect
          ref={ref}
          className={twMerge(
            "block w-full text-sm shadow-sm focus:outline-none",
            error && "border-red-500",
            className
          )}
          styles={baseStyles}
          isMulti={isMulti}
          options={options}
          value={value}
          onChange={onChange}
          placeholder={placeholder || "Select or create..."}
          // ...existing code...
          onInputChange={(newValue: string, actionMeta: any) => {
            // Keep parent callback behavior
            onInputChange?.(newValue);
            // Control input only if parent is not controlling it
            if (inputValue === undefined) {
              setInternalInput(newValue);
            }
          }}
          inputValue={effectiveInputValue}
          isClearable={isClearable}
          isSearchable={isSearchable}
          menuIsOpen={menuIsOpen}
          onMenuOpen={() => {
            setMenuIsOpen(true);
            // Prefill with selected label to "edit" it for single-select
            if (!isMulti && inputValue === undefined) {
              const selected =
                value && !Array.isArray(value) ? value : null;
              if (selected && !internalInput) {
                setInternalInput(selected.label ?? selected.value ?? "");
              }
            }
          }}
          onMenuClose={() => {
            setMenuIsOpen(undefined);
            // Clear the temporary edit buffer when closing (uncontrolled mode)
            if (inputValue === undefined) {
              setInternalInput("");
            }
          }}
          // Let Creatable handle creation; pressing Enter/Tab will create a new option
          // This ensures the new option is selected immediately.
          onCreateOption={(input: string) => {
            const trimmed = input.trim();
            if (!trimmed) return;
            const newOption = { value: trimmed, label: trimmed };
            onChange?.(newOption);
            if (inputValue === undefined) {
              setInternalInput("");
            }
          }}
          components={{
            DropdownIndicator: () => null,
            IndicatorSeparator: () => null,
            NoOptionsMessage,
          }}
          formatCreateLabel={hideCreateLabel ? (inputValue) => inputValue : formatCreateLabel}
          {...otherProps}
        />
        {helperText && (
          <p
            className={`mt-1.5 text-xs ${error ? "text-red-600" : "text-muted-foreground"
              }`}
          >
            {helperText}
          </p>
        )}
        {!helperText && !error && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Type to search, edit current value, or press Enter to create
          </p>
        )}
      </div>
    );
  }
);

CreateEditableAutocomplete.displayName = "CreateEditableAutocomplete";

export default CreateEditableAutocomplete;
