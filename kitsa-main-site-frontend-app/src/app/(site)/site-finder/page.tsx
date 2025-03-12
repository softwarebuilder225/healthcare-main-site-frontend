"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import drawerContent from "./DrawerContents";

const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 top-[76px] z-30 flex items-center justify-center"
      style={{ height: "calc(100vh - 76px)" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-low dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
});

function SiteFinder() {
  const [open, setOpen] = useState(false);
  const [layerName, setLayerName] = useState<string>();
  const [layerData, setLayerData] = useState<LayerData>();
  const [searchQuery, setSearchQuery] = useState("");
  const [condition, setCondition] = useState("");
  const [studyPhase, setStudyPhase] = useState("");

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  return (
    <>
      {/* Form Controls - positioned below the header (76px) */}
      <div className="bg-white dark:bg-gray-800 p-4 mt-[76px]">
        <div className="container mx-auto">
          <div className="grid grid-cols-12 gap-4 items-center">
            {/* Search Form - responsive grid columns */}
            <div className="col-span-12 md:col-span-6 lg:col-span-4 mb-4 md:mb-0">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  id="search-query"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white"
                  placeholder="Ask a question..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Empty space - hidden on small and medium screens, visible on large */}
            <div className="hidden lg:block lg:col-span-4"></div>

            {/* Conditions - responsive grid columns */}
            <div className="col-span-12 md:col-span-3 lg:col-span-2 mb-4 md:mb-0">
              <select
                id="conditions"
                className="w-full px-3 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                style={{
                  backgroundImage:
                    'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 8px center",
                  backgroundSize: "12px",
                }}
              >
                <option value="" disabled selected>
                  Conditions
                </option>
                {/* <option value="all">All Conditions</option>
                <option value="diabetes">Diabetes</option>
                <option value="hypertension">Hypertension</option>
                <option value="cancer">Cancer</option>
                <option value="alzheimers">Alzheimer's</option> */}
              </select>
            </div>

            {/* Study Phase - responsive grid columns */}
            <div className="col-span-12 md:col-span-3 lg:col-span-2">
              <select
                id="study-phase"
                className="w-full px-3 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none"
                value={studyPhase}
                onChange={(e) => setStudyPhase(e.target.value)}
                style={{
                  backgroundImage:
                    'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 8px center",
                  backgroundSize: "12px",
                }}
              >
                <option value="" disabled selected>
                  Select Study Phase
                </option>
                {/* <option value="all">All Phases</option>
                <option value="phase1">Phase 1</option>
                <option value="phase2">Phase 2</option>
                <option value="phase3">Phase 3</option>
                <option value="phase4">Phase 4</option> */}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Mapbox
          setLayerName={setLayerName}
          setLayerData={setLayerData}
          setDrawerOpen={setOpen}
        />
      </div>
      {/* Drawer component using Tailwind */}
      {open && (
        <div
          className="fixed top-[132px] right-0 bottom-0 z-40 w-96 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col"
          role="presentation"
          style={{ height: "calc(100vh - 132px)" }}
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
    </>
  );
}

export default SiteFinder;
