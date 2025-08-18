import React, { useMemo } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

// Initialize the countries library
countries.registerLocale(en);

// Define CountrySelect props interface
interface CountrySelectProps {
  label?: string;
  error?: boolean;
  required?: boolean;
  helperText?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  openDirection?: "bottom" | "top" | "auto"; // New prop for controlling dropdown direction
  [key: string]: any;
}

// Custom CountrySelect component that matches TextField styling
export const CountrySelect = ({
  label,
  required = false,
  error,
  helperText,
  value,
  onChange,
  disabled = false,
  openDirection = "bottom", // Default to opening down
  ...props
}: CountrySelectProps) => {
  // Get country options and convert to 3-letter codes
  const countryOptions = useMemo(() => {
    return countryList()
      .getData()
      .map((country) => ({
        value: countries.alpha2ToAlpha3(country.value), // Convert to 3-letter code
        label: country.label,
        alpha2: country.value, // Keep alpha2 for internal use
      }));
  }, []);

  // Find the selected option based on the 3-letter country code
  const selectedOption = value
    ? countryOptions.find((option) => option.value === value)
    : null;

  const handleChange = (
    selectedOption: {
      value: string | undefined;
      label: string;
      alpha2: string;
    } | null
  ) => {
    onChange(selectedOption ? selectedOption.value || "" : "");
  };

  return (
    <div className="flex flex-col w-full">
      {label && (
        <div className="flex mb-[6px]">
          <label className="block text-sm text-link-100">{label}</label>
          {required && (
            <span className="text-red-600 ml-1" aria-label="required">
              *
            </span>
          )}
        </div>
      )}
      <Select
        value={selectedOption}
        onChange={handleChange}
        options={countryOptions}
        placeholder="Select a country"
        isDisabled={disabled}
        isSearchable={true}
        isClearable={true}
        menuPortalTarget={document.body}
        menuPlacement={openDirection} // Control dropdown direction
        styles={{
          control: (base, state) => ({
            ...base,
            minHeight: "39px", // Match TextField height
            backgroundColor: disabled ? "#f9fafb" : "white",
            borderColor: error
              ? "#ef4444"
              : state.isFocused
              ? "#3b82f6"
              : "#d1d5db",
            borderRadius: "10px",
            borderWidth: "1px",
            boxShadow: state.isFocused
              ? `0 0 0 1px ${error ? "#ef4444" : "#3b82f6"}`
              : "none",
            "&:hover": {
              borderColor: error
                ? "#ef4444"
                : state.isFocused
                ? "#3b82f6"
                : "#9ca3af",
            },
            cursor: disabled ? "not-allowed" : "default",
          }),
          valueContainer: (base) => ({
            ...base,
            padding: "6px 12px",
          }),
          input: (base) => ({
            ...base,
            margin: "0",
            paddingTop: "0",
            paddingBottom: "0",
          }),
          placeholder: (base) => ({
            ...base,
            color: "#9ca3af",
            fontSize: "14px",
          }),
          singleValue: (base) => ({
            ...base,
            color: "#374151",
            fontSize: "16px",
          }),
          menu: (base) => ({
            ...base,
            zIndex: 9999,
            boxShadow:
              "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
          }),
          menuPortal: (base) => ({
            ...base,
            zIndex: 9999,
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected
              ? "#3b82f6"
              : state.isFocused
              ? "#eff6ff"
              : "white",
            color: state.isSelected ? "white" : "#374151",
            cursor: "pointer",
            fontSize: "16px",
            padding: "12px 16px",
            "&:active": {
              backgroundColor: "#3b82f6",
              color: "white",
            },
          }),
          dropdownIndicator: (base) => ({
            ...base,
            color: "#6b7280",
            padding: "8px",
            "&:hover": {
              color: "#374151",
            },
          }),
          indicatorSeparator: () => ({
            display: "none",
          }),
          clearIndicator: (base) => ({
            ...base,
            color: "#6b7280",
            padding: "8px",
            "&:hover": {
              color: "#374151",
            },
          }),
        }}
        {...props}
      />
      {helperText && (
        <p
          className={`mt-1 text-sm ${error ? "text-red-600" : "text-gray-600"}`}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};
