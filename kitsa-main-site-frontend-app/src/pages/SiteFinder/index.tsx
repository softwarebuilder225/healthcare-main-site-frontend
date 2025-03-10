"use client";
import dynamic from 'next/dynamic';
import { useState } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import { drawerContent } from "./DrawerContents";

const Mapbox = dynamic(() => import('./Mapbox'), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 top-[76px] z-30 flex items-center justify-center"
      style={{ height: "calc(100vh - 76px)" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-gray-600 dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
});

function SiteFinder() {
  const [open, setOpen] = useState(false);
  const [layerName, setLayerName] = useState<string>();
  const [layerData, setLayerData] = useState<LayerData>();
  
  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };
  
  return (
    <>
      <Mapbox
        setLayerName={setLayerName}
        setLayerData={setLayerData}
        setDrawerOpen={setOpen}
      />
      {/* Drawer component using Tailwind */}
      {open && (
        <div
          className="fixed top-[76px] right-0 bottom-0 z-40 w-96 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out flex flex-col"
          role="presentation"
          style={{ height: "calc(100vh - 76px)" }}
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