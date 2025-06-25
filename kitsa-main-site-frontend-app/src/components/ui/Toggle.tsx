"use client";

import { useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Filter, LoaderCircle } from "lucide-react";

export interface ToggleProps {
  isListView?: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  filterCount: number;
}

const Toggle = ({
  isListView,
  drawerOpen,
  setDrawerOpen,
  filterCount,
}: ToggleProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      // Check if we're already in the target view
      const targetPrefix = view === "map" ? "/s" : "/l";
      if (pathname?.startsWith(targetPrefix)) {
        // Already in the target view, don't navigate
        return;
      }

      const currentSearchParams = new URLSearchParams(window.location.search);
      const searchParams = currentSearchParams.toString()
        ? `?${currentSearchParams.toString()}`
        : "";
      const prefix = view === "map" ? "s" : "l";
      router.push(`/${prefix}${searchParams}`);
    },
    [router, pathname]
  );

  return (
    <div id="site-filter-menu" className="w-full h-[72px]">
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-between items-center h-full">
          <div className="flex items-center gap-2 md:gap-4">
            {!drawerOpen && (
              <div className="relative">
                <button
                  onClick={() => setDrawerOpen(true)}
                  className={`flex items-center bg-white rounded-full hover:bg-gray-50 transition-colors h-10 pl-3 pr-3 gap-2
                  border-[#DDDDDD] border`}
                  id="filters-toggle"
                  name="filtersToggle"
                >
                  <Filter size={16} color="#4B679F" />
                  <span className="text-xs md:text-sm font-normal text-[#4B679F]">
                    Filters
                    {filterCount > 0 && (
                      <span className="ml-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-blue-500 rounded-full">
                        {filterCount}
                      </span>
                    )}
                  </span>
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div
              className="flex bg-white rounded-full overflow-hidden z-20"
              style={{
                height: "40px",
                width: "133px",
                border: "1px solid #DDDDDD",
                padding: "4px 2px",
              }}
            >
              <button
                id="map-view-button"
                name="mapView"
                className="flex-1 flex items-center justify-center rounded-full transition-colors text-xs md:text-sm font-normal"
                style={{
                  color: !isListView ? "#0E82FF" : "#4B679F",
                  backgroundColor: !isListView
                    ? "rgba(14, 130, 255, 0.08)"
                    : "transparent",
                }}
                onClick={() => handleToggleView("map")}
                disabled={!isListView}
                title={
                  !isListView ? "Already in map view" : "Switch to map view"
                }
              >
                Map
              </button>
              <div
                style={{
                  width: "1px",
                  height: "24px",
                  backgroundColor: "#DDDDDD",
                  alignSelf: "center",
                }}
              />
              <button
                id="list-view-button"
                name="listView"
                className="flex-1 flex items-center justify-center rounded-full transition-colors hover:bg-gray-50 text-xs md:text-sm font-normal"
                style={{
                  color: isListView ? "#0E82FF" : "#4B679F",
                  backgroundColor: isListView
                    ? "rgba(14, 130, 255, 0.08)"
                    : "transparent",
                }}
                onClick={() => handleToggleView("list")}
                disabled={isListView}
                title={
                  isListView ? "Already in list view" : "Switch to list view"
                }
              >
                List
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Toggle;
