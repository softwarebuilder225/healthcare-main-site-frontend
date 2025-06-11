import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  Heart,
  EllipsisVertical,
  MapPin,
  Mail,
  Phone,
  Users,
  FileUser,
  ChevronDown,
} from "lucide-react";
import ChipItems from "@/components/SharedComponent/ChipItems";
import { SiteCardProps } from "@/types/sites/list";

const SiteCard = ({
  site,
  index,
  isExpanded,
  isFavorited,
  onToggleExpand,
  onToggleFavorite,
  handleViewSiteDetails
}: SiteCardProps) => {
  const [openMenu, setOpenMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenu(!openMenu);
  };

  const handleCardClick = () => {
    onToggleExpand(index);
  };

  const formatLocation = () => {
    return [site.city, site.zip, site.state].filter(Boolean).join(", ");
  };

  return (
    <div className="relative h-full w-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md hover:border-gray-200">
        {/* Main Card Content */}
        <div
          className="p-4 lg:p-6 cursor-pointer relative"
          onClick={handleCardClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCardClick();
            }
          }}
        >
          {/* Desktop Action Buttons - Top Left */}
          <div
            className="hidden lg:flex absolute top-4 left-4 items-center gap-1 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative" ref={dropdownRef}>
              {/* Desktop Dropdown Menu */}
              {openMenu && (
                <div className="absolute left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                  <button
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewSiteDetails(site);
                    }}
                  >
                    View Details
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start gap-4">
            {/* Image Section */}
            <div
              className="flex-shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-row lg:flex-col gap-4 lg:gap-0">
                <div className="w-20 h-16 lg:w-24 lg:h-20 rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={site.image || "/images/mock-default.png"}
                    alt={site.name}
                    width={96}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Mobile Action Buttons */}
                <div className="flex lg:hidden items-start gap-2 ml-auto">
                  <button
                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors favorite-button"
                    data-site-id={site.id}
                    onClick={(e) => onToggleFavorite(site.id, e)}
                    aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
                  >
                    <Heart
                      className="w-5 h-5 transition-colors"
                      fill={isFavorited ? "#ed8936" : "none"}
                      stroke={isFavorited ? "#ed8936" : "currentColor"}
                      strokeWidth={1.5}
                    />
                  </button>

                  <div className="relative" ref={dropdownRef}>
                    <button
                      className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={toggleMenu}
                      aria-label="More options"
                    >
                      <EllipsisVertical className="w-5 h-5" />
                    </button>

                    {/* Mobile Dropdown Menu */}
                    {openMenu && (
                      <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <button
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewSiteDetails(site);
                          }}
                        >
                          View Details
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                {/* Main Info */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2 line-clamp-2">
                    {site.name}
                  </h2>

                  <div className="flex items-start text-sm text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                    <span className="line-clamp-1">{formatLocation()}</span>
                  </div>

                  {/* Contact Info - Always visible */}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-sm text-gray-600">
                    {site.email && (
                      <div className="flex items-center min-w-0">
                        <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{site.email}</span>
                      </div>
                    )}
                    {site.phone && (
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{site.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Trial Statistics - Middle Section (Desktop) */}
                <div className="flex flex-row lg:flex-col gap-3 lg:gap-2 justify-between lg:justify-center lg:items-center lg:px-8">
                  <div className="flex items-center text-blue-600">
                    <Users className="w-4 h-4 mr-1 lg:mr-2" />
                    <span className="text-sm font-medium whitespace-nowrap">
                      {site.recruiting_trials_count || 0} Active Trials
                    </span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <FileUser className="w-4 h-4 mr-1 lg:mr-2" />
                    <span className="text-sm whitespace-nowrap">
                      {site.total_trials_count || 0} Total Trials
                    </span>
                  </div>
                </div>

                {/* Desktop Expand Button - Right Side */}
                <div className="hidden lg:flex flex-col justify-between items-end gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors favorite-button"
                      data-site-id={site.id}
                      onClick={(e) => onToggleFavorite(site.id, e)}
                      aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
                    >
                      <Heart
                        className="w-5 h-5 transition-colors"
                        fill={isFavorited ? "#ed8936" : "none"}
                        stroke={isFavorited ? "#ed8936" : "currentColor"}
                        strokeWidth={1.5}
                      />
                    </button>
                    <button
                      className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={toggleMenu}
                      aria-label="More options"
                    >
                      <EllipsisVertical className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleExpand(index);
                    }}
                    aria-label={isExpanded ? "Collapse details" : "Expand details"}
                  >
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Expand Button */}
        <div className="lg:hidden border-t border-gray-100">
          <button
            className="w-full py-3 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(index);
            }}
          >
            <span className="text-sm mr-2">
              {isExpanded ? "Hide Details" : "Show Details"}
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""
                }`}
            />
          </button>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="border-t border-gray-100 p-4 lg:p-6 bg-gray-50">
            <div className="space-y-6">
              {/* Contact & Action Section */}
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                <div className="space-y-3">
                  {(site.email || site.phone) && (
                    <>
                      <h3 className="text-sm font-semibold text-gray-900 mb-3">
                        Contact Information:
                      </h3>
                      <div className="space-y-2">
                        {site.email && (
                          <div className="flex items-center text-sm text-gray-700">
                            <Mail className="w-4 h-4 mr-3 text-gray-400" />
                            <a
                              href={`mailto:${site.email}`}
                              className="hover:text-blue-600 transition-colors"
                            >
                              {site.email}
                            </a>
                          </div>
                        )}
                        {site.phone && (
                          <div className="flex items-center text-sm text-gray-700">
                            <Phone className="w-4 h-4 mr-3 text-gray-400" />
                            <a
                              href={`tel:${site.phone}`}
                              className="hover:text-blue-600 transition-colors"
                            >
                              {site.phone}
                            </a>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewSiteDetails(site);
                  }}
                  className="px-6 py-2 border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 text-sm font-medium transition-colors lg:ml-4 flex-shrink-0"
                >
                  View Site Details
                </button>
              </div>

              {/* Conditions */}
              {site.all_conditions && site.all_conditions.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Conditions:
                  </h3>
                  <ChipItems items={site.all_conditions} />
                </div>
              )}

              {/* Sponsors */}
              {site.all_sponsors && site.all_sponsors.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Sponsors:
                  </h3>
                  <ChipItems items={site.all_sponsors} chipColor="warning" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteCard;