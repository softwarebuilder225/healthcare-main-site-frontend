import React from "react";

// ─── Variant + Color types ────────────────────────────────────────────────────

export type ChipVariant =
  | "default"  // solid neutral pill  (legacy default)
  | "status"   // dot + label pill    (initialized, in_progress, etc.)
  | "badge"    // icon + label pill   (pending w/ clock, completed w/ check)
  | "tag"      // subtle tinted pill  (condition / sponsor / topic tags)
  | "ring";    // ring-inset outline  (Recruiting-style)

export type ChipColor =
  | "neutral"
  | "green" | "emerald"
  | "sky" | "blue"
  | "violet" | "purple"
  | "amber" | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "cyan"
  | "slate"
  | "primary";

// ─── Color token table ────────────────────────────────────────────────────────

export const colorTokens: Record<ChipColor, {
  solid: string;
  subtle: string;
  ring: string;
  dot: string;
}> = {
  neutral: { solid: "bg-muted text-foreground", subtle: "bg-muted text-muted-foreground", ring: "bg-muted text-foreground ring-border", dot: "bg-gray-400" },
  green: { solid: "bg-green-100 text-green-700", subtle: "bg-green-50 text-green-600", ring: "bg-green-50 text-green-700 ring-green-600/20", dot: "bg-green-400" },
  emerald: { solid: "bg-emerald-100 text-emerald-700", subtle: "bg-emerald-50 text-emerald-600", ring: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" },
  sky: { solid: "bg-sky-100 text-sky-700", subtle: "bg-sky-50 text-sky-600", ring: "bg-sky-50 text-sky-700 ring-sky-600/20", dot: "bg-sky-400" },
  blue: { solid: "bg-blue-100 text-blue-700", subtle: "bg-blue-50 text-blue-600", ring: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-400" },
  violet: { solid: "bg-violet-100 text-violet-700", subtle: "bg-violet-50 text-violet-600", ring: "bg-violet-50 text-violet-700 ring-violet-600/20", dot: "bg-violet-400" },
  purple: { solid: "bg-purple-100 text-purple-800", subtle: "bg-purple-50 text-purple-600", ring: "bg-purple-50 text-purple-700 ring-purple-600/20", dot: "bg-purple-400" },
  amber: { solid: "bg-amber-100 text-amber-700", subtle: "bg-amber-50 text-amber-600", ring: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-400" },
  yellow: { solid: "bg-yellow-100 text-yellow-700", subtle: "bg-yellow-50 text-yellow-600", ring: "bg-yellow-50 text-yellow-700 ring-yellow-600/20", dot: "bg-yellow-400" },
  orange: { solid: "bg-orange-100 text-orange-700", subtle: "bg-orange-50 text-orange-600", ring: "bg-orange-50 text-orange-700 ring-orange-600/20", dot: "bg-orange-400" },
  red: { solid: "bg-red-100 text-red-800", subtle: "bg-red-50 text-red-600", ring: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-400" },
  pink: { solid: "bg-pink-100 text-pink-800", subtle: "bg-pink-50 text-pink-600", ring: "bg-pink-50 text-pink-700 ring-pink-600/20", dot: "bg-pink-400" },
  cyan: { solid: "bg-cyan-100 text-cyan-800", subtle: "bg-cyan-50 text-cyan-600", ring: "bg-cyan-50 text-cyan-700 ring-cyan-600/20", dot: "bg-cyan-400" },
  slate: { solid: "bg-slate-100 text-slate-600", subtle: "bg-slate-50 text-slate-500", ring: "bg-slate-50 text-slate-600 ring-slate-600/20", dot: "bg-slate-400" },
  primary: { solid: "bg-primary/10 text-primary", subtle: "bg-primary/5 text-primary", ring: "bg-primary/5 text-primary ring-primary/20", dot: "bg-primary" },
};

// ─── Legacy status → { color, variant } ──────────────────────────────────────

export const legacyStatusMap: Record<string, { color: ChipColor; variant: ChipVariant }> = {
  // ── Workflow / process states (all use "status" variant → show dot) ─────────
  in_process: { color: "yellow", variant: "status" },
  error: { color: "red", variant: "status" },
  success: { color: "green", variant: "status" },
  not_started: { color: "neutral", variant: "status" },
  active: { color: "green", variant: "status" },
  prospect: { color: "yellow", variant: "status" },
  draft: { color: "amber", variant: "status" },
  Draft: { color: "amber", variant: "status" },
  in_progress: { color: "yellow", variant: "status" },
  In_Progress: { color: "yellow", variant: "status" },
  evaluation_in_progress: { color: "yellow", variant: "status" },
  qualified: { color: "green", variant: "status" },
  Qualified: { color: "green", variant: "status" },
  patient_qualified: { color: "green", variant: "status" },
  disqualified: { color: "red", variant: "status" },
  Disqualified: { color: "red", variant: "status" },
  patient_disqualified: { color: "red", variant: "status" },
  smart_match_failure: { color: "red", variant: "status" },
  in_review: { color: "violet", variant: "status" },
  approved: { color: "green", variant: "status" },
  APPROVED: { color: "green", variant: "status" },
  finalized: { color: "green", variant: "status" },
  new_request: { color: "neutral", variant: "status" },
  rejected: { color: "red", variant: "status" },
  REJECTED: { color: "red", variant: "status" },
  pending: { color: "amber", variant: "status" },
  PENDING: { color: "amber", variant: "status" },
  shortlisted: { color: "blue", variant: "status" },
  Shortlisted: { color: "blue", variant: "status" },
  completed: { color: "purple", variant: "status" },
  Completed: { color: "purple", variant: "status" },
  archived: { color: "slate", variant: "status" },
  Archived: { color: "slate", variant: "status" },
  initialized: { color: "sky", variant: "status" },
  Initialized: { color: "sky", variant: "status" },
  on_hold: { color: "yellow", variant: "status" },
  On_Hold: { color: "yellow", variant: "status" },
  verified: { color: "green", variant: "status" },
  unverified: { color: "red", variant: "status" },
  undetermined: { color: "amber", variant: "status" },
  // ── Boolean values (no dot — simple yes/no labels) ────────────────────────
  yes: { color: "green", variant: "default" },
  Yes: { color: "green", variant: "default" },
  no: { color: "red", variant: "default" },
  No: { color: "red", variant: "default" },
  // ── Event / action type labels (no dot — used in activity logs) ───────────
  CREATED: { color: "neutral", variant: "default" },
  DELETED: { color: "red", variant: "default" },
  MERGED: { color: "green", variant: "default" },
  UPDATED: { color: "yellow", variant: "default" },
  delete: { color: "red", variant: "default" },
  rename: { color: "yellow", variant: "default" },
  location: { color: "yellow", variant: "default" },
  coordinates: { color: "yellow", variant: "default" },
  merge: { color: "green", variant: "default" },
  document_upload: { color: "green", variant: "default" },
  status_update: { color: "purple", variant: "default" },
  meeting_scheduled: { color: "orange", variant: "default" },
  task_assigned: { color: "cyan", variant: "default" },
  follow_up_request: { color: "pink", variant: "default" },
  // ── Priority levels (no dot) ──────────────────────────────────────────────
  low: { color: "neutral", variant: "default" },
  medium: { color: "yellow", variant: "default" },
  high: { color: "orange", variant: "default" },
  urgent: { color: "red", variant: "default" },
  // ── Tag / content labels ──────────────────────────────────────────────────
  tag: { color: "cyan", variant: "tag" },
  tag1: { color: "orange", variant: "tag" },
  note: { color: "primary", variant: "tag" },
  // ── Recruiting ring badge ─────────────────────────────────────────────────
  Recruiting: { color: "emerald", variant: "ring" },
  recruiting: { color: "emerald", variant: "ring" },
};

// ─── Chip component ───────────────────────────────────────────────────────────

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: React.ReactNode;
  className?: string;
  /** Legacy status string — auto-resolves color+variant */
  status?: string;
  /** Explicit variant */
  variant?: ChipVariant;
  /** Explicit color */
  color?: ChipColor;
  /** Icon shown before label (badge variant) */
  icon?: React.ReactNode;
  /** Show a dot indicator (status/ring variants show dot by default) */
  dot?: boolean;
  /**
   * Corner rounding. Defaults to "full" (pill shape).
   * - "full" → rounded-full (pill)
   * - "lg"   → rounded-lg
   * - "md"   → rounded-md
   * - "sm"   → rounded-sm
   */
  rounded?: "full" | "lg" | "md" | "sm";
}

const Chip: React.FC<ChipProps> = ({
  label,
  className = "",
  status = "",
  variant,
  color,
  icon,
  dot,
  rounded = "full",
  ...props
}) => {
  const roundedClass = {
    full: "rounded-full",
    lg: "rounded-lg",
    md: "rounded-md",
    sm: "rounded-sm",
  }[rounded];
  const legacy = status ? legacyStatusMap[status] : undefined;
  const resolvedVariant: ChipVariant = variant ?? legacy?.variant ?? "default";
  const resolvedColor: ChipColor = color ?? legacy?.color ?? "neutral";

  const tokens = colorTokens[resolvedColor];

  let colorClass: string;
  let extraClass = "";
  let showDot = dot;

  switch (resolvedVariant) {
    case "status":
      colorClass = tokens.subtle;
      showDot = dot !== false;
      break;
    case "ring":
      colorClass = tokens.ring;
      extraClass = "ring-1 ring-inset !font-semibold !text-[11px]";
      showDot = dot !== false;
      break;
    case "tag":
      colorClass = tokens.subtle;
      break;
    case "badge":
      colorClass = tokens.solid;
      break;
    default:
      colorClass = tokens.solid;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${roundedClass} px-2.5 py-1 text-xs font-medium ${extraClass} ${colorClass} ${className}`}
      {...props}
    >
      {showDot && (
        <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${tokens.dot}`} />
      )}
      {icon && !showDot && (
        <span className="flex-shrink-0 flex items-center [&>svg]:h-3 [&>svg]:w-3">{icon}</span>
      )}
      {label}
    </span>
  );
};

export default Chip;
