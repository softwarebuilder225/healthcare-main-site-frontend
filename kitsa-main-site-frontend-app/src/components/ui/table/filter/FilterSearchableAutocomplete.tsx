import React, { forwardRef, useState, useMemo } from "react";
import CreatableSelect from "react-select/creatable";
import { twMerge } from "tailwind-merge";

interface FilterSearchableAutocompleteProps {
  className?: string;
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
}

const controlStyles = (provided: any, state: any) => ({
  ...provided,
  minHeight: "40px",
  borderRadius: "12px",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: state.isFocused
    ? "hsl(var(--primary) / 0.6)"
    : "hsl(var(--border) / 0.8)",
  boxShadow: state.isFocused
    ? "0 0 0 3px hsl(var(--primary) / 0.12)"
    : "none",
  backgroundColor: state.isDisabled
    ? "hsl(var(--muted))"
    : "hsl(var(--background))",
  transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  "&:hover": {
    borderColor: state.isFocused
      ? "hsl(var(--primary) / 0.6)"
      : "hsl(var(--foreground) / 0.4)",
  },
});

const baseStyles = {
  control: controlStyles,
  multiValue: (provided: any) => ({
    ...provided,
    backgroundColor: "hsl(var(--primary) / 0.08)",
    border: "1px solid hsl(var(--primary) / 0.15)",
    borderRadius: "5px",
    padding: "0 3px",
    display: "flex",
    alignItems: "center",
    margin: "2px 3px 2px 0",
    minHeight: "22px",
    height: "22px",
  }),
  multiValueLabel: (provided: any) => ({
    ...provided,
    color: "hsl(var(--foreground))",
    fontWeight: 400,
    fontSize: "12px",
    padding: "0 3px",
    lineHeight: 1.2,
    display: "flex",
    alignItems: "center",
  }),
  multiValueRemove: (provided: any) => ({
    ...provided,
    background: "hsl(var(--primary) / 0.15)",
    borderRadius: "50%",
    color: "hsl(var(--primary))",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "14px",
    width: "14px",
    minWidth: "14px",
    ":hover": {
      backgroundColor: "hsl(var(--primary) / 0.25)",
      color: "hsl(var(--primary))",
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
    color: "hsl(var(--foreground))",
    fontSize: "13px",
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: "2px 8px",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    color: state.isSelected ? "hsl(var(--primary))" : "hsl(var(--foreground))",
    backgroundColor: state.isSelected
      ? "hsl(var(--primary) / 0.1)"
      : state.isFocused
      ? "hsl(var(--muted))"
      : "hsl(var(--background))",
    fontWeight: state.isSelected ? 600 : 400,
    borderRadius: "6px",
    padding: "6px 10px",
    fontSize: "13px",
    cursor: "pointer",
  }),
  menu: (provided: any) => ({
    ...provided,
    borderRadius: "10px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
    backgroundColor: "hsl(var(--background))",
    border: "1px solid hsl(var(--border) / 0.6)",
    zIndex: 9999,
  }),
  menuPortal: (provided: any) => ({
    ...provided,
    zIndex: 9999,
  }),
  menuList: (provided: any) => ({
    ...provided,
    padding: "4px",
    backgroundColor: "hsl(var(--background))",
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: "hsl(var(--muted-foreground) / 0.5)",
    fontSize: "13px",
  }),
  dropdownIndicator: () => ({ display: "none" }),
  indicatorSeparator: () => ({ display: "none" }),
};

const FilterSearchableAutocomplete = forwardRef<any, FilterSearchableAutocompleteProps>(
  (
    {
      className = "",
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

    const filteredOptions = useMemo(() => {
      if (!inputQuery || inputQuery.length < charLimit) return [];
      const query = inputQuery.toLowerCase();
      return searchableOptions
        .filter((option) => option.toLowerCase().includes(query))
        .map((option) => ({ value: option, label: option }))
        .slice(0, 50);
    }, [searchableOptions, inputQuery, charLimit]);

    const handleInputChange = (newValue: string) => {
      setInputQuery(newValue);
      if (onInputChange) onInputChange(newValue);
      return newValue;
    };

    const NoOptionsMessage = (props: any) => {
      const { inputValue } = props;
      if (!inputValue || inputValue.length < charLimit) {
        return (
          <div className="px-3 py-2 text-[12px] text-muted-foreground">
            Type at least {charLimit} characters to search
          </div>
        );
      }
      return (
        <div className="px-3 py-2 text-[12px] text-muted-foreground">
          No results for "{inputValue}"
        </div>
      );
    };

    return (
      <CreatableSelect
        ref={ref}
        className={twMerge("block w-full focus:outline-none", className)}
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
        components={{
          NoOptionsMessage,
          DropdownIndicator: () => null,
          IndicatorSeparator: () => null,
        }}
        formatCreateLabel={(inputValue) => `Search for "${inputValue}"`}
        isValidNewOption={() => false}
        {...otherProps}
      />
    );
  }
);

FilterSearchableAutocomplete.displayName = "FilterSearchableAutocomplete";

export default FilterSearchableAutocomplete;
