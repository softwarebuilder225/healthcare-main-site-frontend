import React from "react";
import Link from "next/link";

export type BreadcrumbLink = {
  title: string;
  to?: string;
};

type BreadcrumbsProps = {
  heading?: string;
  links: BreadcrumbLink[];
};

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ heading, links }) => {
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
        <h2 className="text-[1.875rem] font-semibold text-[#212121]">
          {heading}
        </h2>
      )}
    </div>
  );
};

export default Breadcrumbs;
