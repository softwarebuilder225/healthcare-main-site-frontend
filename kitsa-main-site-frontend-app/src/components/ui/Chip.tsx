import { yearsToDays } from "date-fns";
import React from "react";

// Map status to Tailwind classes
const statusStyles: Record<string, string> = {
  in_process: "bg-yellow-100 text-yellow-900",
  error: "bg-red-100 text-red-800",
  success: "bg-green-100 text-green-800",
  not_started: "bg-muted-foreground/60 text-background",
  tag: "bg-[#EDFFFB] text-[#3D8E8F]",
  tag1: "bg-orange-100 text-orange-700",
  active: "bg-green-100 text-green-800",
  prospect: "bg-yellow-100 text-yellow-900",

  draft: "bg-primary/10 text-kitsa-navy",
  Draft: "bg-primary/10 text-kitsa-navy",
  in_progress: "bg-yellow-100 text-yellow-900",
  In_Progress: "bg-yellow-100 text-yellow-900",
  evaluation_in_progress: "bg-yellow-100 text-yellow-900",
  qualified: "bg-green-100 text-green-800",
  patient_qualified: "bg-green-100 text-green-800",
  disqualified: "bg-red-100 text-red-800",
  patient_disqualified: "bg-red-100 text-red-800",
  smart_match_failure: "bg-red-100 text-red-800",
  in_review: "bg-orange-100 text-orange-700",
  approved: "bg-green-100 text-green-800",
  APPROVED: "bg-green-100 text-green-800",
  finalized: "bg-green-200 text-green-900",
  new_request: "bg-muted-foreground/60 text-background",
  rejected: "bg-red-100 text-red-800",
  REJECTED: "bg-red-100 text-red-800",
  pending: "bg-yellow-100 text-yellow-900",
  PENDING: "bg-yellow-100 text-yellow-900",

  // Site Selection Dashboard specific statuses
  shortlisted: "bg-primary/10 text-kitsa-navy",
  Shortlisted: "bg-primary/10 text-kitsa-navy",
  Qualified: "bg-green-100 text-green-800",
  Disqualified: "bg-red-100 text-red-800",
  completed: "bg-purple-100 text-purple-800",
  Completed: "bg-purple-100 text-purple-800",
  archived: "bg-slate-100 text-slate-600",
  Archived: "bg-slate-100 text-slate-600",
  initialized: "bg-primary/10 text-kitsa-navy",
  Initialized: "bg-primary/10 text-kitsa-navy",

  verified: "bg-green-100 text-green-800",
  unverified: "bg-red-100 text-red-800",
  yes: "bg-green-100 text-green-800",
  Yes: "bg-green-100 text-green-800",
  no: "bg-red-100 text-red-800",
  No: "bg-red-100 text-red-800",

  CREATED: "bg-muted-foreground/60 text-background",
  DELETED: "bg-red-100 text-red-800",
  MERGED: "bg-green-100 text-green-800",
  UPDATED: "bg-yellow-100 text-yellow-900",

  delete: "bg-red-100 text-red-800",
  rename: "bg-yellow-100 text-yellow-900",
  location: "bg-yellow-100 text-yellow-900",
  coordinates: "bg-yellow-100 text-yellow-900",
  merge: "bg-green-100 text-green-800",

  // Priority levels
  low: "bg-muted text-foreground",
  medium: "bg-yellow-100 text-yellow-900",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-800",

  // Activity types - Site Feasibility Dashboard
  note: "bg-primary/10 text-kitsa-navy",
  document_upload: "bg-green-100 text-green-800",
  status_update: "bg-purple-100 text-purple-800",
  meeting_scheduled: "bg-orange-100 text-orange-700",
  task_assigned: "bg-cyan-100 text-cyan-800",
  follow_up_request: "bg-pink-100 text-pink-800",

  undetermined: "bg-amber-500 text-white",
};

const borderColors: Record<string, string> = {
  in_process: "",
  error: "",
  success: "",
  not_started: "",
  tag: "",
  tag1: "",
  active: "border-green-500",
  prospect: "border-cyan-400",
  archived: "border-slate-300",
  CREATED: "",
  DELETED: "",
  MERGED: "",
  UPDATED: "",
};

interface CustomChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: React.ReactNode;
  className?: string;
  status?: string;
}

const Chip: React.FC<CustomChipProps> = ({
  label,
  className = "",
  status = "",
  ...props
}) => {
  const base =
    "inline-block rounded-full px-3 py-1 text-xs font-normal mr-1 align-middle";
  const colorClass = statusStyles[status] || "bg-muted text-foreground"; // Default fallback color
  const borderClass = borderColors[status] || "";

  return (
    <span
      className={`${base} ${colorClass} ${borderClass} ${className}`}
      {...props}
    >
      {label}
    </span>
  );
};

export default Chip;
