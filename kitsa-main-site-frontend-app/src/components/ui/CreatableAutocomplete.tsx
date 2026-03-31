import React, { forwardRef } from "react";
import CreatableSelect from "react-select/creatable";
import { twMerge } from "tailwind-merge";

interface CreatableAutocompleteProps {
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
  menuPortalTarget?: HTMLElement | null;
  styles?: any;
  isDisabled?: boolean;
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
  }),
  multiValue: (provided: any) => ({
    ...provided,
    backgroundColor: "#e6fffb",
    border: "1px solid #e6fffb",
    borderRadius: "4px",
    padding: "0 4px",
    display: "flex",
    alignItems: "center",
    margin: "2px 4px 2px 0",
    minHeight: "24px",
    height: "24px",
  }),
  multiValueLabel: (provided: any) => ({
    ...provided,
    color: "#262626",
    fontWeight: 400,
    fontSize: "1em",
    padding: "2px 4px 0 4px",
    lineHeight: 1.2,
    display: "flex",
    alignItems: "center",
  }),
  multiValueRemove: (provided: any, state: any) => ({
    ...provided,
    background: "#13c2c2",
    borderRadius: "20px",
    color: "#fff",
    fontSize: "10px",
    margin: "0 0 0 0",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "14px",
    width: "14px",
    minWidth: "14px",
    ":hover": {
      backgroundColor: "#13c2c2",
      color: "#fff",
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
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: "3px 9px",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    color: state.isSelected ? "#1677ff" : "#212121",
    backgroundColor: state.isSelected
      ? "#E0F2FE"
      : state.isFocused
      ? "#F0F7FF"
      : "#fff",
    fontWeight: state.isSelected ? 600 : 500,
    borderRadius: "8px",
    padding: "8px 12px",
    cursor: "pointer",
  }),
  menu: (provided: any, state: any) => ({
    ...provided,
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    zIndex: 20,
    display:
      state.selectProps.options?.length === 0 && !state.inputValue
        ? "none"
        : "block",
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "4px",
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: "#A0A0A0",
    fontSize: "14px",
  }),
};

const CreatableAutocomplete = forwardRef<any, CreatableAutocompleteProps>(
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
      hideCreateLabel = true,
      menuPortalTarget,
      styles,
      isDisabled = false,
      ...otherProps
    },
    ref
  ) => {
    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label className="block text-sm text-link-100 mb-1">{label}</label>
        )}
        <CreatableSelect
          ref={ref}
          className={twMerge(
            "block w-full text-sm shadow-sm focus:outline-none",
            className
          )}
          styles={{ ...baseStyles, ...styles }}
          isMulti={isMulti}
          options={options}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onKeyDown={onKeyDown}
          onInputChange={onInputChange}
          inputValue={inputValue}
          isClearable={isClearable}
          isSearchable={isSearchable}
          menuPortalTarget={menuPortalTarget}
          isDisabled={isDisabled}
          components={{
            DropdownIndicator: () => null,
            IndicatorSeparator: () => null,
            NoOptionsMessage: () => null,
          }}
          {...(hideCreateLabel && {
            formatCreateLabel: (inputValue) => inputValue,
          })}
          {...otherProps}
        />
        {helperText && (
          <p
            className={`mt-1 text-sm ${
              error ? "text-red-600" : "text-gray-500"
            }`}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

CreatableAutocomplete.displayName = "CreatableAutocomplete";

export default CreatableAutocomplete;
