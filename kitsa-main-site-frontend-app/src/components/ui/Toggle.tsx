"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

export interface ToggleProps {
  isListView?: boolean;
}

const Toggle = ({ isListView }: ToggleProps) => {
  const router = useRouter();

  const handleToggleView = useCallback(
    (view: "map" | "list") => {
      const currentSearchParams = new URLSearchParams(window.location.search);
      const searchParams = currentSearchParams.toString()
        ? `?${currentSearchParams.toString()}`
        : "";
      const prefix = view === "map" ? "s" : "l";
      router.push(`/${prefix}${searchParams}`);
    },
    [router]
  );

  return (
    <div
      id="site-filter-menu"
      className="w-full h-[72px] bg-[#FAFAFA] shadow-[0_1px_0_0_#E5E7EB]"
    >
      <div className="container mx-auto pl-2 pr-4 h-full">
        <div className="flex justify-end h-full">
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
