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
  menuPosition?: "absolute" | "fixed";
  styles?: any;
  isDisabled?: boolean;
  backgroundColor?: string;
  controlMinHeight?: string;
  // Any other react-select props can be added as needed
}

const makeBaseStyles = (backgroundColor = "white", controlMinHeight = "41.7px") => ({
  control: (provided: any, state: any) => ({
    ...provided,
    minHeight: controlMinHeight,
    borderRadius: "8px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: state.isFocused ? "#3395FF" : "#E2E2E2",
    outline: "none",
    outlineOffset: "0",
    boxShadow: state.isFocused
      ? "0 0 0 4px rgba(51,149,255,0.15)"
      : "none",
    backgroundColor: state.isDisabled ? "#e5e7eb" : backgroundColor,
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    "&:hover": {
      borderColor: state.isFocused ? "#3395FF" : "rgba(23,23,23,0.3)",
    },
  }),
  multiValue: (provided: any) => ({
    ...provided,
    backgroundColor: "#EFF6FF",
    border: "1px solid #BFDBFE",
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
    color: "#1D4ED8",
    fontWeight: 400,
    fontSize: "0.875em",
    padding: "2px 4px 0 4px",
    lineHeight: 1.2,
    display: "flex",
    alignItems: "center",
  }),
  multiValueRemove: (provided: any) => ({
    ...provided,
    background: "#3395FF",
    borderRadius: "20px",
    color: "#fff",
    fontSize: "10px",
    margin: "0",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "14px",
    width: "14px",
    minWidth: "14px",
    ":hover": {
      backgroundColor: "#0073FF",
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
    color: "#111827",
    fontSize: "15px",
    fontWeight: 400,
    fontFamily: "Roboto, sans-serif",
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: "2px 14px",
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: "#111827",
    fontSize: "15px",
    fontWeight: 400,
    fontFamily: "Roboto, sans-serif",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    color: state.isSelected ? "#1677ff" : "#212121",
    backgroundColor: state.isSelected
      ? "#E0F2FE"
      : state.isFocused
        ? "#F0F7FF"
        : "#fff",
    fontWeight: 400,
    borderRadius: "8px",
    padding: "8px 12px",
    cursor: "pointer",
  }),
  menu: (provided: any, state: any) => ({
    ...provided,
    borderRadius: "8px",
    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)",
    border: "1px solid #e5e7eb",
    zIndex: 20,
    display:
      state.selectProps.options?.length === 0 && !state.inputValue
        ? "none"
        : "block",
  }),
  menuPortal: (provided: any) => ({
    ...provided,
    zIndex: 9999,
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "4px",
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: "#9ca3af",
    fontSize: "15px",
    fontWeight: 400,
  }),
});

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
      backgroundColor = "white",
      controlMinHeight = "41.7px",
      ...otherProps
    },
    ref
  ) => {
    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label className="block text-sm font-semibold text-foreground mb-1">{label}</label>
        )}
        <CreatableSelect
          ref={ref}
          className={twMerge(
            "block w-full text-sm shadow-sm focus:outline-none",
            className
          )}
          styles={{ ...makeBaseStyles(backgroundColor, controlMinHeight), ...styles }}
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
            className={`mt-1 text-sm ${error ? "text-red-600" : "text-muted-foreground"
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
