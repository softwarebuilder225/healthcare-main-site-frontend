import type { ReactNode } from "react";

export type PaletteElementType =
  | "text_field"
  | "textarea"
  | "date_picker"
  | "time"
  | "radio"
  | "toggle"
  | "checklist"
  | "dropdown"
  | "checkbox"
  | "upload"
  | "divider";

export type PaletteElement = {
  type: PaletteElementType;
  title: string;
  icon: ReactNode;
};

export type BuiltItem = {
  id: string;
  key: string;
  type: PaletteElementType;
  title: string;

  // For text_field only; defaults to "text".
  inputType?: "text" | "number";

  label: string;
  placeholder: string;
  description: string;
  required: boolean;

  // Layout: 12-column grid span (default 12)
  colSpan?: 12 | 6 | 4 | 3;

  items?: string[];
};

export const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
