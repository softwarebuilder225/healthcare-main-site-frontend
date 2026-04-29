import React, { forwardRef, useState, useMemo, useEffect } from "react";
import CreatableSelect from "react-select/creatable";
import { twMerge } from "tailwind-merge";

interface SearchableAutocompleteProps {
  className?: string;
  label?: string;
  error?: boolean;
  helperText?: string;
  fullWidth?: boolean;
  isMulti?: boolean;
  searchableOptions: string[];
  value?: any;
  onChange?: (value: any) => void;
  placeholder?: string;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  onInputChange?: (inputValue: string) => void;
  inputValue?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  charLimit?: number;
  // Any other react-select props can be added as needed
}

const baseStyles = {
  control: (provided: any, state: any) => ({
    ...provided,
    minHeight: "41.13px",
    borderRadius: "8px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: state.isFocused ? "#3395FF" : "#E2E2E2",
    boxShadow: state.isFocused ? "0 0 0 4px rgba(51,149,255,0.15)" : "none",
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    "&:hover": {
      borderColor: state.isFocused ? "#3395FF" : "#9ca3af",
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
  menu: (provided: any) => ({
    ...provided,
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    zIndex: 20,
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

const SearchableAutocomplete = forwardRef<any, SearchableAutocompleteProps>(
  (
    {
      className = "",
      label,
      error = false,
      helperText,
      fullWidth = false,
      isMulti = false,
      searchableOptions,
      value,
      onChange,
      placeholder,
      onKeyDown,
      onInputChange,
      inputValue,
      isClearable = true,
      isSearchable = true,
      charLimit = 3,
      ...otherProps
    },
    ref
  ) => {
    const [inputQuery, setInputQuery] = useState<string>("");

    // Filter options based on input query
    const filteredOptions = useMemo(() => {
      if (!inputQuery || inputQuery.length < charLimit) {
        return [];
      }

      const query = inputQuery.toLowerCase();
      return searchableOptions
        .filter((option) => option.toLowerCase().includes(query))
        .map((option) => ({
          value: option,
          label: option,
        }))
        .slice(0, 50); // Limit to 50 results for performance
    }, [searchableOptions, inputQuery, charLimit]);

    // Handle input change
    const handleInputChange = (newValue: string) => {
      setInputQuery(newValue);
      if (onInputChange) {
        onInputChange(newValue);
      }
      return newValue;
    };

    // Handle menu open - only show if we have enough characters
    const handleMenuOpen = () => {
      return inputQuery.length >= charLimit;
    };

    // Custom NoOptionsMessage component
    const NoOptionsMessage = (props: any) => {
      const { inputValue } = props;
      if (!inputValue || inputValue.length < charLimit) {
        return (
          <div className="px-4 py-2 text-sm text-muted-foreground">
            Type at least {charLimit} characters to search
          </div>
        );
      }
      return (
        <div className="px-4 py-2 text-sm text-muted-foreground">
          No results found for "{inputValue}"
        </div>
      );
    };

    return (
      <div className={`${fullWidth ? "w-full" : ""}`}>
        {label && (
          <label className="block text-sm text-muted-foreground mb-1">{label}</label>
        )}
        <CreatableSelect
          ref={ref}
          className={twMerge(
            "block w-full text-sm shadow-sm focus:outline-none",
            className
          )}
          styles={baseStyles}
          isMulti={isMulti}
          options={filteredOptions}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onKeyDown={onKeyDown}
          onInputChange={handleInputChange}
          inputValue={inputValue}
          isClearable={isClearable}
          isSearchable={isSearchable}
          onMenuOpen={handleMenuOpen}
          components={{
            NoOptionsMessage,
            DropdownIndicator: () => null,
            IndicatorSeparator: () => null,
          }}
          formatCreateLabel={(inputValue) => `Search for "${inputValue}"`}
          isValidNewOption={() => false}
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

SearchableAutocomplete.displayName = "SearchableAutocomplete";

export default SearchableAutocomplete;
