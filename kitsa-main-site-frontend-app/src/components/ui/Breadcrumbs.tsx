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
                    className="text-[0.875rem] font-medium text-[#1677FF]"
                  >
                    {link.title}
                  </Link>
                ) : (
                  <h6 className="text-[0.875rem] font-medium text-[#8C8C8C]">
                    {link.title}
                  </h6>
                )}
              </li>
              {index < links.length - 1 && (
                <li aria-hidden="true" className="text-[#8C8C8C]">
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
          <h2 className="text-xl font-medium text-[#262626]">{heading}</h2>
          {headingActions ? (
            <div className="flex flex-shrink-0 flex-wrap items-center justify-end gap-2">
              {headingActions}
            </div>
          ) : null}
        </div>
      )}

      {/* Subheading */}
      {subheading && (
        <div className="text-sm font-bold text-[#595959]">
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
