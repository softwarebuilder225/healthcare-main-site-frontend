import React, { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { default as ReactSelect, components } from "react-select";
import Spin from "./Spin";

// Update AutocompleteProps
interface AutocompleteProps {
  className?: string;
  label?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  isMulti?: boolean;
  options: any[]; // changed to any[] for flexibility
  value?: any;
  onChange?: (value: any) => void;
  placeholder?: string;
  isDisabled?: boolean;
  loading?: boolean;
  getOptionLabel?: (option: any) => string;
  onInputChange?: (query: string) => void;
  inputValue?: string;
  onSelect?: (option: any) => void;
  minLength?: number;
  renderOption?: (option: any) => React.ReactNode;
  menuPortalTarget?: HTMLElement | null;
  menuPosition?: "absolute" | "fixed";
  styles?: any;
  placeholderFontSize?: string | number; // Font size for placeholder text (default: 14px)
  onMenuScrollToBottom?: () => void;
  menuFooter?: React.ReactNode;
  filterOption?: (option: any, inputValue: string) => boolean;
}

// Simple spinner
const Spinner = () => <Spin size={"small"} />;

const Autocomplete = forwardRef<any, AutocompleteProps>(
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
      isDisabled,
      loading = false,
      getOptionLabel = (option: any) => option.label ?? option.name ?? "",
      onInputChange,
      onSelect,
      minLength,
      renderOption,
      menuPortalTarget,
      menuPosition,
      styles,
      placeholderFontSize = "14px",
      menuFooter,
      ...otherProps
    },
    ref
  ) => {
    // Map options for react-select
    const mappedOptions = options.map((option) => ({
      ...option,
      label: getOptionLabel(option),
      value: option.id ?? option.value ?? option.name,
    }));

    // Handle select change
    const handleChange = (selected: any) => {
      // If it's a register option, don't set it as the value, just trigger onSelect
      if (selected?.isRegister) {
        if (onSelect) onSelect(selected);
        return;
      }

      if (onChange) onChange(selected);
      if (onSelect) onSelect(selected);
    };

    // Filter out register options from the value to ensure they're never displayed as selected
    const filteredValue = value && value.isRegister ? null : value;

    // Handle input change
    const handleInputChange = (inputValue: string) => {
      if (onInputChange) onInputChange(inputValue);
      return inputValue;
    };

    // Custom Option rendering
    const Option = (props: any) => {
      const { data, innerProps, isFocused, isSelected } = props;
      return (
        <div
          {...innerProps}
          className={twMerge(
            "px-4 py-2 text-left cursor-pointer rounded-md transition-colors",
            isFocused
              ? "bg-primary/5 text-primary"
              : isSelected
              ? "bg-primary/10 text-kitsa-navy font-semibold"
              : "bg-card text-foreground",
            "hover:bg-primary/10 hover:text-kitsa-navy"
          )}
        >
          {renderOption ? renderOption(data) : data.label}
        </div>
      );
    };

    // Base styles for the Autocomplete component
    const baseStyles = {
      control: (provided: any, state: any) => ({
        ...provided,
        minHeight: "41.13px",
        borderRadius: "8px",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: error ? "#EF4444" : state.isFocused ? "#3395FF" : "#E2E2E2",
        boxShadow: state.isFocused ? "0 0 0 4px rgba(51,149,255,0.15)" : "none",
        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          borderColor: error ? "#EF4444" : state.isFocused ? "#3395FF" : "#9ca3af",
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
        padding: "0 4px 0 4px",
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
        margin: "0 2px 0 0",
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
        textAlign: "left", // left align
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
        transition: "background 0.2s, color 0.2s",
      }),
      menu: (provided: any) => ({
        ...provided,
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        zIndex: 20,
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
        color: "#A0A0A0",
        fontSize:
          typeof placeholderFontSize === "number"
            ? `${placeholderFontSize}px`
            : placeholderFontSize,
      }),
    };

    // Custom LoadingIndicator for react-select
    const LoadingIndicator = (props: any) =>
      loading ? (
        <div className="pr-2 flex items-center">
          <Spinner />
        </div>
      ) : null;

    const MenuList = (props: any) => (
      <components.MenuList {...props}>
        {props.children}
        {menuFooter ? (
          <div className="px-3 py-2 border-t border-border">
            {menuFooter}
          </div>
        ) : null}
      </components.MenuList>
    );

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label className="block text-sm text-muted-foreground mb-1">{label}</label>
        )}
        <ReactSelect
          ref={ref}
          className={twMerge(
            "block w-full text-sm shadow-sm focus:outline-none",
            className
          )}
          styles={{ ...baseStyles, ...styles }}
          isMulti={isMulti}
          options={mappedOptions}
          value={filteredValue}
          onChange={handleChange}
          placeholder={placeholder}
          onInputChange={handleInputChange}
          components={{
            ClearIndicator: () => null,
            LoadingIndicator,
            Option,
            MenuList,
          }}
          isLoading={loading}
          isDisabled={isDisabled}
          menuPortalTarget={menuPortalTarget}
          menuPosition={menuPosition}
          {...otherProps}
        />
        {helperText && (
          <p
            className={`mt-1 text-sm ${
              error ? "text-red-600" : "text-muted-foreground"
            }`}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Autocomplete.displayName = "Autocomplete";

export default Autocomplete;
