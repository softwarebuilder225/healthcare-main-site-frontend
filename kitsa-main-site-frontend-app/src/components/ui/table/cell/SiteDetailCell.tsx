import Image from "next/image";
import { EnvironmentOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

type SiteDetailCellProps = {
  row: any;
  onViewDetails?: () => void;
};

export default function SiteDetailCell({
  row,
  onViewDetails,
}: SiteDetailCellProps) {
  const { site } = row;
  const { location } = site;

  return (
    <div className="px-3 md:px-4 flex flex-col md:flex-row md:items-center cursor-pointer relative">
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
            className="object-cover w-24 h-20 md:w-full md:h-full rounded-[8px]"
          />
        </div>
      </div>

      <div className="flex-grow pr-0 md:pr-4 flex flex-col justify-center mb-3 md:mb-0">
        {/* Title row */}
        <div className="mb-1">
          <h2 className="text-primary md:text-body-lg font-semibold text-secondary-900 md:pr-0 line-clamp-2">
            {site.name || site.profile_id}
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
      </div>
      <div>
        {/* View Site Details Button */}
        {onViewDetails && (
          <div>
            <Button
              variant="primary"
              title="View Site Details"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails();
              }}
              className="py-2 md:py-1 px-4 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 text-sm font-medium transition-colors whitespace-nowrap"
            />
          </div>
        )}
      </div>
    </div>
  );
}
