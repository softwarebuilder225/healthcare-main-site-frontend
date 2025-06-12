import Image from "next/image";
import {
  EnvironmentOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";

type SiteDetailCellProps = {
  row: any;
};

export default function SiteDetailCell({ row }: SiteDetailCellProps) {
  const { site } = row;
  const { location } = site;
  const { statistics } = site;

  return (
    <div className="p-3 md:p-4 flex flex-col md:flex-row md:items-center cursor-pointer">
      <div
        className="w-full md:w-24 h-20 mb-3 md:mb-0 md:mr-4 rounded-md overflow-hidden flex-shrink-0 flex items-center"
        onClick={(e) => e.stopPropagation()} // Prevent image clicks from triggering expand
      >
        <div className="flex md:block w-full">
          <Image
            src={"/images/FeaturedSites/sites-1.png"}
            alt={site.name}
            width={100}
            height={80}
            className="object-cover w-24 h-20 md:w-full md:h-full"
          />
        </div>
      </div>

      <div className="flex-grow pr-0 md:pr-4 flex flex-col justify-center mb-3 md:mb-0">
        {/* Title row */}
        <div className="mb-1">
          <h2 className="text-primary md:text-body-lg font-semibold text-secondary-900 md:pr-0 line-clamp-2">
            {site.name || "Unknown Site"}
          </h2>
        </div>

        {/* Location */}
        <div className="flex items-center text-body-sm text-secondary">
          <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="truncate">
            {[location.city, location.state, location.zip]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>

        {/* Contacts Section - Always visible */}
        <div className="flex items-center space-x-4 mt-2">
          {site.email && (
            <div className="flex items-center text-body-sm text-secondary-900">
              <MailOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
              <span className="truncate">{site.email}</span>
            </div>
          )}
          {site.phone && (
            <div className="flex items-center text-body-sm text-secondary-900">
              <PhoneOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
              {site.phone}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
