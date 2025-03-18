"use client";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import drawerContent from "./DrawerContents";
import Filters from "./Filter";

// Use dynamic import for Mapbox with a shorter loading timeout
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 top-[64px] z-30 flex items-center justify-center"
      style={{ height: "calc(100vh - 64px)" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-low dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
  // Set a lower loading timeout since we're optimizing the initial map load
  ssr: false, 
});

function SiteFinder() {
  const [open, setOpen] = useState(false);
  const [layerName, setLayerName] = useState<string>();
  const [layerData, setLayerData] = useState<LayerData>();
  const [searchQuery, setSearchQuery] = useState("");
  const [condition, setCondition] = useState("");
  const [studyPhase, setStudyPhase] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  // Check if the screen is mobile-sized
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint in Tailwind
    };

    // Initial check
    checkIfMobile();

    // Add event listener for window resize
    window.addEventListener("resize", checkIfMobile);

    // Indicate that component is ready to render map
    setMapReady(true);

    // Clean up
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  return (
    <>
      <Filters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        condition={condition}
        setCondition={setCondition}
        studyPhase={studyPhase}
        setStudyPhase={setStudyPhase}
      />

      {/* Render Mapbox only when component is ready */}
      {mapReady && (
        <div
          className={`relative z-30 ${isMobile ? "mt-82" : ""}`}
          aria-labelledby="slide-over-title"
          role="dialog"
          aria-modal="true"
        >
          <Mapbox
            setLayerName={setLayerName}
            setLayerData={setLayerData}
            setDrawerOpen={setOpen}
            isMobile={isMobile}
          />
        </div>
      )}

      {/* Drawer component for medium and large screens */}
      {open && !isMobile && (
        <div
          className="fixed top-[117px] right-0 bottom-0 z-40 w-96 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col shadow-xl"
          role="presentation"
          style={{ height: "calc(100vh - 117px)" }}
        >
          <div className="p-6 pb-2 relative border-b border-gray-200 dark:border-gray-700">
            <h5 className="text-xl font-semibold dark:text-white">
              {layerName}
            </h5>
            {/* Close button */}
            <button
              onClick={toggleDrawer(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          {/* Content area with proper scrolling */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-2">{drawerContent(layerData)}</div>
          </div>
        </div>
      )}

      {/* Full-screen modal for small screens */}
      {open && isMobile && (
        <div
          className="fixed inset-0 z-50 bg-white dark:bg-gray-800 overflow-hidden flex flex-col animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center">
            <h5 className="text-xl font-semibold dark:text-white flex-1 truncate">
              {layerName}
            </h5>
            {/* Close button */}
            <button
              onClick={toggleDrawer(false)}
              className="p-1 ml-2 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          {/* Content area with proper scrolling */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">{drawerContent(layerData)}</div>
          </div>
        </div>
      )}

      {/* Add some CSS for animations */}
      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-in-out;
        }
      `}</style>
    </>
  );
}

export default SiteFinder;