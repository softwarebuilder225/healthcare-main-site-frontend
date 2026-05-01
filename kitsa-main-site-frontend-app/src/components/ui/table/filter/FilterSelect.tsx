import React, { useEffect, useState } from "react";
import { default as ReactSelect, StylesConfig, Props as ReactSelectProps } from "react-select";

interface FilterSelectProps extends ReactSelectProps {
  placeholderFontSize?: string | number;
}

const filterControlStyles = (provided: any, state: any) => ({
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
  backgroundColor: "hsl(var(--background))",
  transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  "&:hover": {
    borderColor: state.isFocused
      ? "hsl(var(--primary) / 0.6)"
      : "hsl(var(--foreground) / 0.4)",
  },
});

const baseStyles: StylesConfig = {
  control: filterControlStyles,
  option: (provided, state) => ({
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
  singleValue: (provided) => ({
    ...provided,
    color: "hsl(var(--foreground))",
    fontWeight: 400,
    fontSize: "13px",
  }),
  placeholder: (provided, _state, placeholderFontSize?: string | number) => ({
    ...provided,
    color: "hsl(var(--muted-foreground) / 0.5)",
    fontWeight: 400,
    fontSize: typeof placeholderFontSize === "number"
      ? `${placeholderFontSize}px`
      : placeholderFontSize ?? "13px",
  }),
  valueContainer: (provided) => ({
    ...provided,
    padding: "1px 10px",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (provided) => ({
    ...provided,
    padding: "0 8px",
    color: "hsl(var(--muted-foreground) / 0.5)",
  }),
  menu: (provided) => ({
    ...provided,
    borderRadius: "10px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
    backgroundColor: "hsl(var(--background))",
    border: "1px solid hsl(var(--border) / 0.6)",
    zIndex: 9999,
  }),
  menuPortal: (provided) => ({
    ...provided,
    zIndex: 9999,
  }),
  menuList: (provided) => ({
    ...provided,
    padding: "4px",
    backgroundColor: "hsl(var(--background))",
  }),
};

const FilterSelect: React.FC<FilterSelectProps> = ({
  placeholderFontSize = "13px",
  styles,
  ...otherProps
}) => {
  const [menuPortalTarget, setMenuPortalTarget] = useState<HTMLElement | null>(
    () => (typeof window !== "undefined" && typeof document !== "undefined" ? document.body : null)
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      setMenuPortalTarget(document.body);
    }
  }, []);

  const mergedStyles: StylesConfig = {
    ...baseStyles,
    ...styles,
    control: (provided, state) => {
      const base = filterControlStyles(provided, state);
      const user = styles?.control?.(provided, state) || {};
      return { ...base, ...user };
    },
    placeholder: (provided, state) => {
      const base = (baseStyles.placeholder as any)?.(provided, state) || {};
      const user = styles?.placeholder?.(provided, state) || {};
      return { ...base, ...user };
    },
  };

  return (
    <ReactSelect
      styles={mergedStyles}
      menuPortalTarget={menuPortalTarget ?? undefined}
      menuPosition="fixed"
      {...otherProps}
    />
  );
};

export default FilterSelect;
