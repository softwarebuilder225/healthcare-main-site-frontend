import React, { useEffect, useState } from "react";
import {
  default as ReactSelect,
  StylesConfig,
  Props as ReactSelectProps,
} from "react-select";

interface SelectProps extends ReactSelectProps {
  styles?: StylesConfig;
  placeholderFontSize?: string | number; // Font size for placeholder text (default: 14px)
  backgroundColor?: string; // Background color for the control (default: white)
}

const Select: React.FC<SelectProps> = ({
  styles,
  placeholderFontSize = "14px",
  backgroundColor = "white",
  ...otherProps
}) => {
  const [menuPortalTarget, setMenuPortalTarget] = useState<HTMLElement | null>(
    () => {
      // If we're already on the client, initialize immediately so the first
      // open of the menu inside modals isn't clipped by overflow/transform.
      if (typeof window !== "undefined" && typeof document !== "undefined") {
        return document.body;
      }
      return null;
    }
  );

  useEffect(() => {
    // Avoid SSR issues; portal only when document is available.
    // Keep as a fallback in case the body wasn't available at init.
    if (typeof document !== "undefined") {
      setMenuPortalTarget(document.body);
    }
  }, []);

  // Base styles for the Select component
  const baseStyles: StylesConfig = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: "41.7px",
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
    singleValue: (provided: any, state: any) => ({
      ...provided,
      color: "#111827",
      fontWeight: 400,
      fontSize: "15px",
      fontFamily: "Roboto, sans-serif",
    }),
    placeholder: (provided: any, state: any) => ({
      ...provided,
      color: "#9ca3af",
      fontWeight: 400,
      fontFamily: "Roboto, sans-serif",
      fontSize:
        typeof placeholderFontSize === "number"
          ? `${placeholderFontSize}px`
          : placeholderFontSize,
    }),
    valueContainer: (provided: any) => ({
      ...provided,
      padding: "2px 14px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    menu: (provided: any) => ({
      ...provided,
      borderRadius: "10px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      zIndex: 20,
    }),
    menuPortal: (provided: any) => ({
      ...provided,
      // Needs to be above modal/backdrop layers.
      zIndex: 9999,
    }),
    menuList: (provided: any) => ({
      ...provided,
      padding: "4px",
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
        // Ensure placeholderFontSize is applied even if user provides custom styles
        return {
          ...basePlaceholderStyles,
          ...userPlaceholderStyles,
          fontSize:
            userPlaceholderStyles.fontSize ||
            (typeof placeholderFontSize === "number"
              ? `${placeholderFontSize}px`
              : placeholderFontSize),
        };
      },
      menu: (provided: any, state: any) => {
        const baseMenuStyles = baseStyles.menu?.(provided, state) || {};
        const userMenuStyles = styles.menu?.(provided, state) || {};
        return { ...baseMenuStyles, ...userMenuStyles };
      },
      menuList: (provided: any, state: any) => {
        const baseMenuListStyles =
          baseStyles.menuList?.(provided, state) || {};
        const userMenuListStyles = styles.menuList?.(provided, state) || {};
        return { ...baseMenuListStyles, ...userMenuListStyles };
      },
      menuPortal: (provided: any, state: any) => {
        const baseMenuPortalStyles =
          baseStyles.menuPortal?.(provided, state) || {};
        const userMenuPortalStyles =
          styles.menuPortal?.(provided, state) || {};
        return { ...baseMenuPortalStyles, ...userMenuPortalStyles };
      },
    }
    : baseStyles;

  const selectProps: ReactSelectProps = {
    ...otherProps,
    styles: mergedStyles,
    // Prevent dropdowns from being clipped inside overflow-hidden containers
    // (common in modals, drawers, cards).
    menuPortalTarget: menuPortalTarget ?? undefined,
    menuPosition: otherProps.menuPosition ?? "fixed",
  };

  return <ReactSelect {...selectProps} />;
};

export default Select;
