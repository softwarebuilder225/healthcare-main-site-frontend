"use client";

import React from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PageHeaderProps {
  /** Small uppercase context label, e.g. "SITE SELECTION" */
  label?: string;
  /** Main page title */
  title: React.ReactNode;
  /**
   * Flexible metadata row shown below the title — chips, tags, stats, etc.
   * Rendered as-is inside the card.
   */
  meta?: React.ReactNode;
  /**
   * Action buttons / links rendered on the right side of the card.
   */
  actions?: React.ReactNode;
  /**
   * Show the thin gradient accent bar at the very top of the card.
   * @default true
   */
  accentBar?: boolean;
  /** Extra classes on the outer wrapper div */
  className?: string;
  /** Extra classes on the card div */
  cardClassName?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const PageHeader: React.FC<PageHeaderProps> = ({
  label,
  title,
  meta,
  actions,
  accentBar = true,
  className = "",
  cardClassName = "",
}) => {
  return (
    <div className={className}>
      {/* Card */}
      <div
        className={`mb-4 overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm ${cardClassName}`}
      >
        {/* Gradient accent bar */}
        {accentBar && (
          <div className="h-0.5 bg-gradient-to-r from-[#3395FF] via-[#3395FF]/70 to-teal-400" />
        )}

        {/* Content */}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
          {/* Left: label + title + meta */}
          <div className="min-w-0 flex-1">
            {label && (
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
            )}
            <h1 className="mt-1 text-lg font-semibold leading-snug text-foreground">
              {title}
            </h1>
            {meta && (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                {meta}
              </div>
            )}
          </div>

          {/* Right: actions */}
          {actions && (
            <div className="flex flex-wrap items-center gap-2 sm:self-end">
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageHeader;
