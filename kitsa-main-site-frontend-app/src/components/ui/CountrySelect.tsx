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
        <div className="flex items-center mb-1 h-6">
          <label className="block text-sm font-semibold text-foreground">{label}</label>
          {required && (
            <span className="text-red-500 ml-1" aria-label="required">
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
        menuPlacement={openDirection} // Control dropdown direction
        styles={{
          control: (base, state) => ({
            ...base,
            minHeight: "41.7px", // Match TextField height
            backgroundColor: disabled ? "#f9fafb" : "white",
            borderColor: error
              ? "#E11D48"
              : state.isFocused
                ? "#3395FF"
                : "#E2E2E2",
            borderRadius: "8px",
            borderWidth: "2px",
            borderStyle: "solid",
            outline: "none",
            outlineOffset: "0",
            boxShadow: state.isFocused
              ? `0 0 0 4px ${error ? "rgba(225,29,72,0.15)" : "rgba(51,149,255,0.15)"}`
              : "none",
            "&:hover": {
              borderColor: error
                ? "#E11D48"
                : state.isFocused
                  ? "#3395FF"
                  : "rgba(23,23,23,0.3)",
            },
            cursor: disabled ? "not-allowed" : "default",
            transition: "border-color 0.15s ease, box-shadow 0.15s ease",
          }),
          valueContainer: (base) => ({
            ...base,
            padding: "2px 14px",
          }),
          input: (base) => ({
            ...base,
            margin: "0",
            paddingTop: "0",
            paddingBottom: "0",
            fontFamily: "Roboto, sans-serif",
          }),
          placeholder: (base) => ({
            ...base,
            color: "#9ca3af",
            fontSize: "15px",
            fontWeight: "400",
            fontFamily: "Roboto, sans-serif",
          }),
          singleValue: (base) => ({
            ...base,
            color: "#111827",
            fontSize: "15px",
            fontWeight: 400,
            fontFamily: "Roboto, sans-serif",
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
          }), option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected
              ? "#3b82f6"
              : state.isFocused
                ? "#eff6ff"
                : "white",
            color: state.isSelected ? "white" : "#111827",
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
              color: "#111827",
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
              color: "#111827",
            },
          }),
        }}
        {...props}
      />
      {helperText && (
        <p
          className={`mt-1 text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};
