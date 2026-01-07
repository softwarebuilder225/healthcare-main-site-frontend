import type { ReactNode } from "react";

export type PaletteElementType =
  | "text_field"
  | "notes"
  | "date_picker"
  | "time"
  | "radio"
  | "toggle"
  | "checklist"
  | "dropdown"
  | "checkbox"
  | "upload";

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

  label: string;
  placeholder: string;
  description: string;
  required: boolean;

  items?: string[];
};

export const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;
