import React, { forwardRef } from "react";
import { twMerge } from "tailwind-merge";
import { default as ReactSelect, components } from "react-select";
import Spin from "@/components/ui/Spin";

interface FilterAutocompleteProps {
  className?: string;
  isMulti?: boolean;
  options: any[];
  value?: any;
  onChange?: (value: any) => void;
  placeholder?: string;
  isDisabled?: boolean;
  loading?: boolean;
  getOptionLabel?: (option: any) => string;
  onInputChange?: (query: string) => void;
  inputValue?: string;
  onSelect?: (option: any) => void;
  renderOption?: (option: any) => React.ReactNode;
  menuPortalTarget?: HTMLElement | null;
  menuPosition?: "absolute" | "fixed";
  styles?: any;
  onMenuScrollToBottom?: () => void;
  menuFooter?: React.ReactNode;
  filterOption?: (option: any, inputValue: string) => boolean;
}

const Spinner = () => <Spin size="small" />;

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
  dropdownIndicator: (provided: any) => ({
    ...provided,
    padding: "0 8px",
    color: "hsl(var(--muted-foreground) / 0.5)",
  }),
  indicatorSeparator: () => ({ display: "none" }),
};

const FilterAutocomplete = forwardRef<any, FilterAutocompleteProps>(
  (
    {
      className = "",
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
      renderOption,
      menuPortalTarget,
      menuPosition,
      styles,
      menuFooter,
      ...otherProps
    },
    ref
  ) => {
    const mappedOptions = options.map((option) => ({
      ...option,
      label: getOptionLabel(option),
      value: option.id ?? option.value ?? option.name,
    }));

    const handleChange = (selected: any) => {
      if (selected?.isRegister) {
        if (onSelect) onSelect(selected);
        return;
      }
      if (onChange) onChange(selected);
      if (onSelect) onSelect(selected);
    };

    const filteredValue = value && value.isRegister ? null : value;

    const handleInputChange = (inputValue: string) => {
      if (onInputChange) onInputChange(inputValue);
      return inputValue;
    };

    const Option = (props: any) => {
      const { data, innerProps, isFocused, isSelected } = props;
      return (
        <div
          {...innerProps}
          className={twMerge(
            "px-3 py-1.5 text-left cursor-pointer rounded-md transition-colors text-[13px]",
            isFocused
              ? "bg-muted text-foreground"
              : isSelected
              ? "bg-primary/10 text-primary font-semibold"
              : "bg-background text-foreground"
          )}
        >
          {renderOption ? renderOption(data) : data.label}
        </div>
      );
    };

    const LoadingIndicator = () =>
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
      <ReactSelect
        ref={ref}
        className={twMerge("block w-full text-sm focus:outline-none", className)}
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
    );
  }
);

FilterAutocomplete.displayName = "FilterAutocomplete";

export default FilterAutocomplete;
