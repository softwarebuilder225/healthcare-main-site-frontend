import React from "react";
import Link from "next/link";

type BreadcrumbLink = {
  title: string;
  to?: string;
};

type BreadcrumbsProps = {
  heading?: string;
  links: BreadcrumbLink[];
};

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ heading, links }) => {
  return (
    <div className="flex flex-col gap-1 mb-2">
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb">
        <ol className="flex items-center gap-2">
          {links.map((link, index) => (
            <React.Fragment key={index}>
              <li>
                {link.to ? (
                  <Link
                    href={link.to}
                    className="text-[0.875rem] font-medium text-[#007BFF] hover:text-[#0056b3] transition-colors duration-200"
                  >
                    {link.title}
                  </Link>
                ) : (
                  <h6 className="text-[0.875rem] font-medium text-[#757575]">
                    {link.title}
                  </h6>
                )}
              </li>
              {index < links.length - 1 && (
                <li aria-hidden="true" className="text-[#757575]">
                  &gt;
                </li>
              )}
            </React.Fragment>
          ))}
        </ol>
      </nav>

      {/* Heading */}
      {heading && (
        <h2 className="text-[1.875rem] font-semibold text-[#333333]">
          {heading}
        </h2>
      )}
    </div>
  );
};

export default Breadcrumbs;
