import type { ReactNode } from "react";

export type FilterField = {
  key: string;
  label: string;
  chipLabel: string;
  /** Lucide icon element rendered in the filter accordion header */
  icon?: ReactNode;
  type:
    | "text"
    | "select"
    | "range"
    | "date"
    | "datetimerange"
    | "checkbox"
    | "number"
    | "autocomplete"
    | "creatableautocomplete"
    | "searchableautocomplete"
    | "boolean";
  options?: { label: string; value: any }[];
  value: any;
  not?: boolean;
  showNot?: boolean;
  min?: number;
  max?: number;
  step?: number;
  marker_step?: number;
  horizontal?: boolean;
  placeholder?: string;
  min_date?: string;
  max_date?: string;
  searchableOptions?: string[];
  charLimit?: number;
};
