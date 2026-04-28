"use client";
import React, { useEffect, useRef, useState } from "react";
import { EditOutlined } from "@ant-design/icons";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { isValidLatitude, isValidLongitude } from "@/utils";

interface SiteLocationMapProps {
  latitude?: number;
  longitude?: number;
  zoom?: number; // Map zoom level
  siteName?: string;
  title?: string;
  onEdit?: () => void;
  onMapClick?: (lat: number, lng: number) => void;
  useFullHeight?: boolean;
  height?: string; // Custom height override (e.g., "h-[200px]")
  className?: string;
  disableZoom?: boolean; // If true, disable all zoom functionality
  disablePan?: boolean; // If true, disable pan/drag functionality
  removeButtons?: boolean; // If true, remove all buttons (NavigationControl and Edit button) except marker
  removeMarker?: boolean; // If true, remove the marker from the map
}

export const SiteLocationMap: React.FC<SiteLocationMapProps> = ({
  latitude,
  longitude,
  zoom = 12,
  siteName,
  title,
  onEdit,
  onMapClick,
  useFullHeight = false,
  height,
  className = "",
  disableZoom = false,
  disablePan = false,
  removeButtons = false,
  removeMarker = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);

  const validLatitude =
    latitude !== undefined && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude !== undefined && isValidLongitude(longitude) ? longitude : null;

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;

    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Helper function to check if container has dimensions
    const hasDimensions = (element: HTMLElement): boolean => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    // Check WebGL support before doing anything
    if (!mapboxgl.supported()) {
      setWebGLSupported(false);
      return;
    }

    // Initialize map with retry logic for containers that might not be ready
    const initializeMap = () => {
      if (!mapContainerRef.current) return;

      // Check if container has dimensions
      if (!hasDimensions(mapContainerRef.current)) {
        // Retry after a short delay
        setTimeout(initializeMap, 50);
        return;
      }

      try {
        // Create map instance only if it doesn't exist
        if (!mapRef.current) {
          mapRef.current = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: "mapbox://styles/mapbox/streets-v12",
            center: [validLongitude, validLatitude],
            zoom: zoom,
            attributionControl: false,
            // Disable zoom interactions if disableZoom is true
            scrollZoom: !disableZoom,
            doubleClickZoom: !disableZoom,
            touchZoomRotate: !disableZoom,
            boxZoom: !disableZoom,
            keyboard: !disableZoom,
            // Disable pan/drag interactions if disablePan is true
            dragPan: !disablePan,
            dragRotate: !disablePan,
          });

          // Only add NavigationControl if removeButtons is false
          if (!removeButtons) {
            mapRef.current.addControl(
              new mapboxgl.NavigationControl(),
              "top-right"
            );
          }

          // Handle map clicks to update coordinates
          if (onMapClick) {
            mapRef.current.on("click", (e) => {
              const { lng, lat } = e.lngLat;
              onMapClick(lat, lng);

              // Update marker position immediately (only if markers are enabled)
              if (!removeMarker) {
                if (markerRef.current) {
                  markerRef.current.setLngLat([lng, lat]);
                } else if (mapRef.current) {
                  // Create new marker if it doesn't exist
                  markerRef.current = new mapboxgl.Marker({
                    color: "#FF5722",
                    scale: 1.2,
                  })
                    .setLngLat([lng, lat])
                    .addTo(mapRef.current);
                }
              }
            });
          }

          // Resize map after it loads to ensure proper rendering
          mapRef.current.on("load", () => {
            if (mapRef.current) {
              mapRef.current.resize();
            }
          });

          // Also resize after delays to ensure container is ready
          setTimeout(() => {
            if (mapRef.current) {
              mapRef.current.resize();
            }
          }, 100);

          setTimeout(() => {
            if (mapRef.current) {
              mapRef.current.resize();
            }
          }, 300);
        } else {
          // Update map center and zoom if coordinates or zoom change
          mapRef.current.setCenter([validLongitude, validLatitude]);
          mapRef.current.setZoom(zoom);
          // Resize to ensure proper rendering
          setTimeout(() => {
            if (mapRef.current) {
              mapRef.current.resize();
            }
          }, 100);
        }
      } catch (error) {
        console.error("Error initializing map:", error);
      }
    };

    // Start initialization
    initializeMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [validLatitude, validLongitude, zoom, onMapClick, disableZoom, disablePan, removeButtons, removeMarker]);

  // Add/update marker
  useEffect(() => {
    if (!mapRef.current || !validLatitude || !validLongitude || removeMarker) {
      // Remove marker if removeMarker is true
      if (removeMarker && markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    try {
      if (!markerRef.current) {
        markerRef.current = new mapboxgl.Marker({
          color: onMapClick ? "#FF5722" : "#0E82FF",
          scale: 1.2,
        })
          .setLngLat([validLongitude, validLatitude])
          .addTo(mapRef.current);

        // Add popup if site name is provided
        if (siteName) {
          const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<h3 class="font-semibold text-sm">${siteName}</h3>`
          );
          markerRef.current.setPopup(popup);
        }
      } else {
        // Update existing marker position
        markerRef.current.setLngLat([validLongitude, validLatitude]);
      }
    } catch (error) {
      console.error("Error updating marker position:", error);
    }
  }, [validLatitude, validLongitude, siteName, onMapClick, removeMarker]);

  // Determine height class
  const heightClass = height ? height : useFullHeight ? "h-full" : "h-[250px]";

  // WebGL not supported fallback
  if (!webGLSupported) {
    return (
      <div
        className={`w-full ${heightClass} bg-muted rounded-lg flex flex-col items-center justify-center relative group gap-1 ${className}`}
      >
        <p className="text-muted-foreground text-sm font-medium">Map unavailable</p>
        <p className="text-muted-foreground text-xs text-center px-4">
          Your browser or environment does not support WebGL, which is required
          to display the map.
        </p>
        {onEdit && !removeButtons && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-card rounded-[5px] shadow-md hover:bg-background transition-colors"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    );
  }

  // Error state
  if (!validLatitude || !validLongitude) {
    return (
      <div
        className={`w-full ${heightClass} bg-muted rounded-lg flex items-center justify-center relative group ${className}`}
      >
        <p className="text-muted-foreground text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please check latitude and longitude values"
            : "Location not available"}
        </p>
        {onEdit && !removeButtons && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-card rounded-[5px] shadow-md hover:bg-background transition-colors"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      {title && (
        <h4 className="font-semibold text-foreground mb-2 text-center">
          {title}
        </h4>
      )}
      <div
        className={`w-full ${heightClass} rounded-lg overflow-hidden relative group`}
      >
        <div
          ref={mapContainerRef}
          className="w-full h-full"
          style={{ minHeight: "128px", position: "relative" }}
        />
        {onEdit && !removeButtons && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-card rounded-[5px] shadow-md hover:bg-background transition-colors z-10"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SiteLocationMap;
