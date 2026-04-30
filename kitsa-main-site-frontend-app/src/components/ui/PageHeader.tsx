"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PageHeaderTab {
  /** Stable identifier; used for `activeTabKey` matching and as React key */
  key: string;
  /** Tab label */
  label: React.ReactNode;
  /** If provided, the tab renders as a Next.js Link */
  href?: string;
  /** If provided (and no `href`), the tab renders as a button */
  onClick?: () => void;
}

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
   * Tabs rendered as a section at the bottom of the header card.
   */
  tabs?: PageHeaderTab[];
  /**
   * Explicit active tab key. If omitted, the active tab is auto-detected
   * by matching `tab.href` against the current pathname (`startsWith`).
   */
  activeTabKey?: string;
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
  tabs,
  activeTabKey,
  accentBar = true,
  className = "",
  cardClassName = "",
}) => {
  const pathname = usePathname();

  const isTabActive = (tab: PageHeaderTab): boolean => {
    if (activeTabKey !== undefined) return activeTabKey === tab.key;
    if (tab.href && pathname) return pathname.startsWith(tab.href);
    return false;
  };

  const tabClass = (active: boolean): string =>
    `relative inline-flex h-11 shrink-0 items-center px-1 text-[14px] tracking-tight transition-colors ${
      active
        ? "border-b-[3px] border-primary font-bold text-primary"
        : "font-semibold text-muted-foreground hover:text-foreground"
    }`;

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
            <div className="flex flex-wrap items-center gap-2 self-end">
              {actions}
            </div>
          )}
        </div>

        {/* Tabs */}
        {tabs && tabs.length > 0 && (
          <div className="border-t border-border/60 bg-muted/20 px-4">
            <div className="flex min-w-0 items-end justify-center gap-8 overflow-x-auto">
              {tabs.map((tab) => {
                const active = isTabActive(tab);
                if (tab.href) {
                  return (
                    <Link
                      key={tab.key}
                      href={tab.href}
                      className={tabClass(active)}
                    >
                      {tab.label}
                    </Link>
                  );
                }
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={tab.onClick}
                    className={tabClass(active)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
