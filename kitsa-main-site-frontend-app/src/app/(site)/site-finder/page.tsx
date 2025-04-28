"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import Loader from "@/components/Common/Loader";
import { LayerData } from "@/types/sitefinder";
import InfoPanel from "./InfoPanel"; // Import the InfoPanel component
import Filters from "./Filter"; // Import the Filters component

// Use dynamic import for Mapbox with a shorter loading timeout
const Mapbox = dynamic(() => import("./Mapbox"), {
  loading: () => (
    <div
      className="bg-gray-200 dark:bg-gray-700 fixed inset-0 z-30 flex items-center justify-center"
      style={{ height: "100vh" }}
    >
      <div className="flex flex-col items-center justify-center">
        <Loader />
        <p className="mt-4 text-low dark:text-gray-300">Loading map...</p>
      </div>
    </div>
  ),
  ssr: false,
});

function SiteFinder() {
  const [open, setOpen] = useState<boolean>(false);
  const [layerName, setLayerName] = useState<string | undefined>("");
  const [layerData, setLayerData] = useState<LayerData>({});
  const [layerFullData, setLayerFullData] = useState<LayerData>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [studyPhase, setStudyPhase] = useState<string>("");
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [animationState, setAnimationState] = useState<
    "initial" | "opening" | "open" | "closing"
  >("initial");
  const animationTimer = useRef<NodeJS.Timeout | null>(null);

  // Initialize searchQuery from URL parameters if available
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    if (query) {
      setSearchQuery(query);
    }
  }, []);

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

  // Handle panel visibility with smooth animation for both opening and closing
  useEffect(() => {
    // Clear any existing timers to prevent conflicts
    if (animationTimer.current) {
      clearTimeout(animationTimer.current);
    }

    if (open) {
      // Panel is being opened - first make it visible with initial state
      setIsVisible(true);
      setAnimationState("opening");

      // Then trigger animation by setting it to 'open' state after a small delay
      // This delay is needed for the browser to recognize the initial state
      animationTimer.current = setTimeout(() => {
        setAnimationState("open");
      }, 10);
    } else {
      // Panel is being closed - start the closing animation
      setAnimationState("closing");

      // Remove panel from DOM after animation completes
      animationTimer.current = setTimeout(() => {
        setIsVisible(false);
        setAnimationState("initial");
      }, 300);
    }

    return () => {
      if (animationTimer.current) {
        clearTimeout(animationTimer.current);
      }
    };
  }, [open]);

  const closeDrawer = () => {
    setOpen(false);
  };

  // Helper function to get animation class
  const getAnimationClass = () => {
    switch (animationState) {
      case "initial":
        return "";
      case "opening":
        return "pre-open";
      case "open":
        return "open";
      case "closing":
        return "closed";
      default:
        return "";
    }
  };

  // Handle URL parameter changes during runtime (for deep linking)
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const query = params.get('q');
      const lng = params.get('lng');
      const lat = params.get('lat');
      
      if (query) {
        setSearchQuery(query);
      }
      
      // Auto-open info panel if we have specific coordinates
      // This assumes the map component will handle plotting the marker
      if (lng && lat) {
        // You might want to fetch data here or let the Mapbox component handle it
        setOpen(true);
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      {/* Render Mapbox with 64px top margin */}
      {mapReady && (
        <div
          className="absolute inset-0 z-20"
          aria-labelledby="map-title"
          role="application"
          style={{ top: "64px", height: "calc(100vh - 64px)" }}
        >
          <Mapbox
            setLayerName={setLayerName}
            setLayerData={setLayerData}
            setLayerFullData={setLayerFullData}
            setDrawerOpen={setOpen}
            isMobile={isMobile}
          />
        </div>
      )}

      {/* Filters component with fixed position */}
      <div className="fixed top-[73px] left-[300px] right-[300px]" style={{ zIndex: 20 }}>
        <Filters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          condition={condition}
          setCondition={setCondition}
          studyPhase={studyPhase}
          setStudyPhase={setStudyPhase}
        />
      </div>

      {/* Info Panel for desktop */}
      {isVisible && !isMobile && (
        <div
          className={`fixed top-20 right-1.5 bottom-0 z-40 w-96 flex flex-col info-panel-desktop ${getAnimationClass()}`}
          role="presentation"
          style={{ height: "calc(100vh - 80px)" }}
        >
          <InfoPanel
            fullData={layerFullData}
            data={layerData}
            title={layerName}
            onClose={closeDrawer}
            isMobile={isMobile}
          />
        </div>
      )}

      {/* Full-screen modal for mobile */}
      {isVisible && isMobile && (
        <div
          className={`fixed inset-0 z-50 overflow-hidden flex flex-col info-panel-mobile ${getAnimationClass()}`}
          role="dialog"
          aria-modal="true"
        >
          <InfoPanel
            fullData={layerFullData}
            data={layerData}
            title={layerName}
            onClose={closeDrawer}
            isMobile={isMobile}
          />
        </div>
      )}

      {/* Add CSS for smooth animations */}
      <style jsx global>{`
        /* Desktop panel animations */
        .info-panel-desktop {
          transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
        }

        .info-panel-desktop.pre-open {
          transform: translateX(100%);
          opacity: 0;
        }

        .info-panel-desktop.open {
          transform: translateX(0);
          opacity: 1;
        }

        .info-panel-desktop.closed {
          transform: translateX(100%);
          opacity: 0;
        }

        /* Mobile panel animations */
        .info-panel-mobile {
          transition: transform 300ms ease-in-out, opacity 300ms ease-in-out;
          transform-origin: bottom center;
        }

        .info-panel-mobile.pre-open {
          transform: translateY(30%);
          opacity: 0;
        }

        .info-panel-mobile.open {
          transform: translateY(0);
          opacity: 1;
        }

        .info-panel-mobile.closed {
          transform: translateY(30%);
          opacity: 0;
        }
      `}</style>
    </div>
  );
}

export default SiteFinder;