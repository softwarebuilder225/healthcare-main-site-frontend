"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { ChevronDown, Layers, List } from "lucide-react";
import { Layer } from "@/types/sites/site-finder";
import Button from "@/components/ui/Button";

interface MapControlsProps {
  layers: Layer[];
  selectedLayer: string | null;
  onToggleLayer: (layerId: string | null) => void;
  cancerTypes: string[];
  selectedCancerType: string;
  setSelectedCancerType: (type: string) => void;
  layerControls: any;
  mapLoaded: boolean;
  isLayerLoading: boolean;
}

const MapControls: React.FC<MapControlsProps> = ({
  layers,
  selectedLayer,
  onToggleLayer,
  cancerTypes,
  selectedCancerType,
  setSelectedCancerType,
  layerControls,
  mapLoaded,
  isLayerLoading,
}) => {
  const router = useRouter();
  const [isDataLayersOpen, setIsDataLayersOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dataLayersDropdownRef = useRef<HTMLDivElement>(null);

  // Detect mobile based on screen size
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    // Run once on mount
    handleResize();

    // Add resize listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Memoized dropdown position calculation
  const dropdownPosition = useMemo(() => {
    if (!dataLayersDropdownRef.current || !isDataLayersOpen)
      return { top: 0, right: 0 };

    const rect = dataLayersDropdownRef.current.getBoundingClientRect();
    const dropdownWidth = 280; // w-[280px]
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;

    // Calculate right position to align dropdown's right edge with button's right edge
    const rightPosition = viewportWidth - rect.right;

    return {
      top: rect.bottom + 8,
      right: rightPosition,
    };
  }, [isDataLayersOpen]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dataLayersDropdownRef.current &&
        !dataLayersDropdownRef.current.contains(event.target as Node)
      ) {
        const dropdownPanel = document.querySelector(
          ".map-layers-dropdown-panel"
        );
        if (dropdownPanel && !dropdownPanel.contains(event.target as Node)) {
          setIsDataLayersOpen(false);
        }
      }
    };

    if (isDataLayersOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isDataLayersOpen]);

  const toggleDataLayers = useCallback(() => {
    setIsDataLayersOpen((prev) => !prev);
  }, []);

  const handleLayerToggle = useCallback(
    async (layer: Layer) => {
      if (!layerControls) return;

      // Hide all layers first
      layers.forEach((l: any) => {
        const lId = l.id;
        const lOutlineId = `${l.id}-outline`;
        try {
          if (window._mapboxInstance?.getLayer(lId)) {
            window._mapboxInstance.setLayoutProperty(lId, "visibility", "none");
          }
          if (window._mapboxInstance?.getLayer(lOutlineId)) {
            window._mapboxInstance.setLayoutProperty(
              lOutlineId,
              "visibility",
              "none"
            );
          }
        } catch (error) {
          // Ignore errors
        }
      });

      try {
        if (selectedLayer === layer.id) {
          onToggleLayer(null);
          layerControls.removeLegend();
        } else {
          onToggleLayer(layer.id);

          if (layer.id === "2016-2020-county-cancer-profile") {
            await layerControls.loadLayer(layer.id, selectedCancerType);
          } else {
            await layerControls.loadLayer(layer.id);
          }
        }
      } catch (error) {
        console.error("Error toggling layer:", error);
      }
    },
    [layerControls, layers, selectedLayer, onToggleLayer, selectedCancerType]
  );

  const handleChangeCancerType = useCallback(
    async (option: any) => {
      if (!option) return;

      const newCancerType = option.value;
      setSelectedCancerType(newCancerType);

      if (!layerControls) return;

      try {
        if (
          selectedLayer &&
          selectedLayer === "2016-2020-county-cancer-profile"
        ) {
          await layerControls.loadLayer(selectedLayer, newCancerType);
        }
      } catch (error) {
        console.error("Error changing cancer type:", error);
      }
    },
    [setSelectedCancerType, layerControls, selectedLayer]
  );

  const handleListViewToggle = useCallback(() => {
    if (typeof window !== "undefined") {
      // Cancel all pending tile requests immediately
      if (window.cancelMapRequests) {
        window.cancelMapRequests();
      }

      // Trigger map-to-list event so the map page can persist bounds to localStorage
      window.dispatchEvent(new CustomEvent("toggle-map-to-list"));

      // Preserve all current query params (filters + map position) when switching to list view
      const currentSearchParams = new URLSearchParams(window.location.search);
      const searchParams = currentSearchParams.toString()
        ? `?${currentSearchParams.toString()}`
        : "";

      // Navigate immediately without waiting for any async work
      router.push(`/l${searchParams}`);
    }
  }, [router]);

  // Memoized dropdown panel
  const dropdownPanel = useMemo(() => {
    if (!isDataLayersOpen) return null;

    const cancerTypeOptions = cancerTypes.map((cancer) => ({
      value: cancer,
      label: cancer,
    }));

    const selectedCancerOption = cancerTypeOptions.find(
      (option) => option.value === selectedCancerType
    );

    return createPortal(
      <div
        className="fixed bg-card map-layers-dropdown-panel w-[280px] rounded-2xl border border-border p-4 font-sans overflow-hidden z-[1000] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.06),0px_1px_3px_0px_rgba(0,0,0,0.1)]"
        style={{
          top: dropdownPosition.top,
          right: dropdownPosition.right,
        }}
      >
        <div className="space-y-0">
          {layers.map((layer: any, index: number) => (
            <div
              key={layer.id}
              className={`transition-all duration-200 py-0.5 my-0.5 ${index < layers.length - 1 ? "border-b border-border" : ""
                }`}
            >
              <button
                onClick={() => handleLayerToggle(layer)}
                className={`flex items-center w-full text-left transition-colors duration-200 h-auto py-3 px-2 rounded-lg ${isLayerLoading ? "opacity-60 cursor-wait" : ""
                  }`}
                disabled={isLayerLoading}
              >
                <div className="flex items-start gap-2 w-full">
                  <Icon
                    icon={
                      selectedLayer === layer.id
                        ? "mdi:checkbox-marked"
                        : "mdi:checkbox-blank-outline"
                    }
                    color={selectedLayer === layer.id ? "#1677ff" : "#3E3E3E"}
                    width="16"
                    height="16"
                  />
                  <span
                    className={`text-xs md:text-sm font-normal leading-[18px] ${selectedLayer === layer.id
                      ? "text-primary"
                      : "text-foreground"
                      }`}
                  >
                    {layer.name}
                  </span>
                </div>
              </button>

              {selectedLayer === layer.id &&
                selectedLayer === "2016-2020-county-cancer-profile" && (
                  <div className="pb-2 mx-8">
                    <label
                      htmlFor="cancer-type-select"
                      className="block text-xs font-medium text-muted-foreground mb-2"
                    >
                      Cancer Type
                    </label>
                    <select
                      id="cancer-type-select"
                      value={selectedCancerType}
                      onChange={(e) =>
                        handleChangeCancerType({ value: e.target.value })
                      }
                      disabled={isLayerLoading}
                      className="w-full px-3 py-2 border border-border rounded text-sm"
                    >
                      {cancerTypeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>,
      document.body
    );
  }, [
    isDataLayersOpen,
    dropdownPosition,
    layers,
    selectedLayer,
    isLayerLoading,
    handleLayerToggle,
    selectedCancerType,
    handleChangeCancerType,
    cancerTypes,
  ]);

  return (
    <div
      className={`absolute ${isMobile ? "top-[10px]" : "top-4"} right-4 z-30 flex items-center gap-2`}
    >
      {/* Map Layers — frosted glass (matches split-view screenshot) */}
      <div ref={dataLayersDropdownRef} className="relative">
        <Button
          type="button"
          variant="ghost"
          size="small"
          onClick={toggleDataLayers}
          disabled={!mapLoaded || isLayerLoading}
          aria-expanded={isDataLayersOpen}
          aria-haspopup="dialog"
          className={twMerge(
            "h-9 min-h-9 gap-1.5 border border-white/60 bg-white/80 px-3.5 text-[12px] font-medium text-foreground/80 shadow-md backdrop-blur-xl ring-1 ring-foreground/5 hover:bg-white hover:text-foreground hover:shadow-lg hover:border-white/60 [&_svg]:!size-3.5",
            selectedLayer && "border-primary/30 ring-primary/25",
            (!mapLoaded || isLayerLoading) && "cursor-wait opacity-75",
          )}
        >
          <Layers className="text-primary/70" aria-hidden />
          <span className="hidden sm:inline">Map Layers</span>
          <ChevronDown className="opacity-50" aria-hidden />
        </Button>
        {dropdownPanel}
      </div>

      {/* List — gradient pill (matches split-view screenshot) */}
      <Button
        type="button"
        size="small"
        onClick={handleListViewToggle}
        className="h-9 gap-1.5 rounded-full bg-gradient-to-r from-[hsl(210_65%_57%)] to-[hsl(160_35%_52%)] px-5 text-xs text-white shadow-sm hover:opacity-95"
      >
        <List aria-hidden />
        List
      </Button>
    </div>
  );
};

export default MapControls;
