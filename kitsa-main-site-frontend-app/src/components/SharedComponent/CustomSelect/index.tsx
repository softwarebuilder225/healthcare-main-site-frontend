import React from "react";
import {
  default as ReactSelect,
  StylesConfig,
  Props as ReactSelectProps,
} from "react-select";

interface SelectProps extends ReactSelectProps {
  styles?: StylesConfig;
}

const Select: React.FC<SelectProps> = ({ styles, ...otherProps }) => {
  // Base styles for the Select component
  const baseStyles: StylesConfig = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: "39px",
      borderRadius: "10px",
      // Add Tailwind classes compatibility if needed
      // This keeps react-select's styling approach but could integrate Tailwind if required
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      color: "#111111",
      fontWeight: 500,
    }),
    singleValue: (provided: any, state: any) => ({
      ...provided,
      color: "#111111",
      fontWeight: 500,
    }),
    placeholder: (provided: any, state: any) => ({
      ...provided,
      color: "#A0A0A0",
      fontWeight: 400,
      fontSize: "14px",
    }),
  };

  // Properly merge the base styles with user-provided styles
  const mergedStyles: StylesConfig = styles
    ? {
        ...baseStyles,
        ...styles,
        // Deep merge for nested objects
        control: (provided: any, state: any) => {
          const baseControlStyles = baseStyles.control?.(provided, state) || {};
          const userControlStyles = styles.control?.(provided, state) || {};
          return { ...baseControlStyles, ...userControlStyles };
        },
        option: (provided: any, state: any) => {
          const baseOptionStyles = baseStyles.option?.(provided, state) || {};
          const userOptionStyles = styles.option?.(provided, state) || {};
          return { ...baseOptionStyles, ...userOptionStyles };
        },
        singleValue: (provided: any, state: any) => {
          const baseSingleValueStyles =
            baseStyles.singleValue?.(provided, state) || {};
          const userSingleValueStyles =
            styles.singleValue?.(provided, state) || {};
          return { ...baseSingleValueStyles, ...userSingleValueStyles };
        },
        placeholder: (provided: any, state: any) => {
          const basePlaceholderStyles =
            baseStyles.placeholder?.(provided, state) || {};
          const userPlaceholderStyles =
            styles.placeholder?.(provided, state) || {};
          return { ...basePlaceholderStyles, ...userPlaceholderStyles };
        },
      }
    : baseStyles;

  return <ReactSelect styles={mergedStyles} {...otherProps} />;
};

export default Select;
