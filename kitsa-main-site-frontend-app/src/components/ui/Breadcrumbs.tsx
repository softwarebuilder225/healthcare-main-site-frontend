import React from "react";
import Link from "next/link";

export type BreadcrumbLink = {
  title: string;
  to?: string;
};

type BreadcrumbsProps = {
  heading?: string;
  /** Rendered on the same row as the heading (e.g. workspace tabs), right-aligned on wide screens. */
  headingActions?: React.ReactNode;
  subheading?: React.ReactNode;
  actions?: React.ReactNode;
  links: BreadcrumbLink[];
};

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  heading,
  headingActions,
  subheading,
  actions,
  links,
}) => {
  return (
    <div className="flex flex-col gap-1 mb-4">
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb">
        <ol className="flex items-center gap-2">
          {links.map((link, index) => (
            <React.Fragment key={index}>
              <li>
                {link.to ? (
                  <Link
                    href={link.to}
                    className="text-[0.875rem] font-medium text-primary"
                  >
                    {link.title}
                  </Link>
                ) : (
                  <h6 className="text-[0.875rem] font-medium text-muted-foreground">
                    {link.title}
                  </h6>
                )}
              </li>
              {index < links.length - 1 && (
                <li aria-hidden="true" className="text-muted-foreground">
                  &gt;
                </li>
              )}
            </React.Fragment>
          ))}
        </ol>
      </nav>

      {/* Heading */}
      {heading && (
        <div className="flex flex-wrap items-end justify-between gap-3 gap-y-2">
          <h2 className="text-xl font-medium text-foreground">{heading}</h2>
          {headingActions ? (
            <div className="flex flex-shrink-0 flex-wrap items-center justify-end gap-2">
              {headingActions}
            </div>
          ) : null}
        </div>
      )}

      {/* Subheading */}
      {subheading && (
        <div className="text-sm font-bold text-muted-foreground">
          {subheading}
        </div>
      )}

      {/* Actions */}
      {actions && (
        <div className="mt-1">
          {actions}
        </div>
      )}
    </div>
  );
};

export default Breadcrumbs;
