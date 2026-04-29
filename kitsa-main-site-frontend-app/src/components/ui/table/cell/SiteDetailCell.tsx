import Image from "next/image";
import { EnvironmentOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

type SiteDetailCellProps = {
  title?: string;
  name?: string;
  profile_id: string;
  city?: string;
  state?: string;
  zip?: string;
  onViewDetails?: () => void;
};

export default function SiteDetailCell({
  title = "Site Details",
  name,
  profile_id,
  city,
  state,
  zip,
  onViewDetails,
}: SiteDetailCellProps) {
  return (
    <div
      className="px-3 md:px-4 py-2 flex flex-col md:flex-row md:items-center cursor-pointer relative"
      data-no-expand
    >
      {/* <div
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
      </div> */}

      <div className="flex-grow pr-0 md:pr-4 flex flex-col justify-center mb-3 md:mb-0">
        {/* Title row */}
        <div className="mb-1">
          <h2 className="text-foreground md:text-base font-semibold md:pr-0 line-clamp-2">
            {name || profile_id}
          </h2>
        </div>

        {/* Location */}
        <div className="flex items-center text-sm text-muted-foreground">
          <EnvironmentOutlined className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="truncate">
            {[city, state, zip].filter(Boolean).join(", ")}
          </span>
        </div>
      </div>
      <div>
        {/* View Site Details Button */}
        {onViewDetails && (
          <Button
            variant="outline"
            size="sm"
            title={title}
            className="h-7 px-3 text-xs shadow-none text-foreground hover:bg-secondary whitespace-nowrap"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails();
            }}
          />
        )}
      </div>
    </div>
  );
}
