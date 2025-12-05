import React, { useState, useEffect, useRef } from "react";
import { CloseOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import TextField from "@/components/ui/TextField";
import Spin from "@/components/ui/Spin";

// Map imports
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

export const EditSiteCoordsModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentLatitude,
  currentLongitude,
  siteName,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (latitude: string, longitude: string) => Promise<void>;
  currentLatitude: number;
  currentLongitude: number;
  siteName: string;
  loading: boolean;
}) => {
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  // Map refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setLatitude(currentLatitude.toString());
      setLongitude(currentLongitude.toString());
    }
  }, [isOpen, currentLatitude, currentLongitude]);

  // Initialize map when modal opens
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    // Set Mapbox access token
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    // Create map instance
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [currentLongitude, currentLatitude],
      zoom: 10,
      attributionControl: false,
    });

    // Add navigation control
    mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add marker for current coordinates
    markerRef.current = new mapboxgl.Marker({
      color: "#0E82FF",
      scale: 1.2,
    })
      .setLngLat([currentLongitude, currentLatitude])
      .addTo(mapRef.current);

    // Handle map clicks to update coordinates
    mapRef.current.on("click", (e) => {
      const { lng, lat } = e.lngLat;

      // Update state
      setLongitude(lng.toFixed(6));
      setLatitude(lat.toFixed(6));

      // Update marker position
      if (markerRef.current) {
        markerRef.current.setLngLat([lng, lat]);
      } else {
        // Create new marker if it doesn't exist
        if (mapRef.current) {
          markerRef.current = new mapboxgl.Marker({
            color: "#FF5722",
            scale: 1.2,
          })
            .setLngLat([lng, lat])
            .addTo(mapRef.current);
        }
      }
    });

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [isOpen, currentLatitude, currentLongitude]);

  const handleConfirm = async () => {
    setMessage(null);
    try {
      await onConfirm(latitude.trim(), longitude.trim());
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error?.message || "Failed to update coordinates",
      });
    }
  };

  const isFormValid = latitude.trim() && longitude.trim();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Edit Site Coordinates</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <CloseOutlined className="text-lg" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Message display */}
          {message && (
            <div className="mb-4">
              <InlineMessage
                type={message.type}
                message={message.text}
                onClose={() => setMessage(null)}
              />
            </div>
          )}

          <div className="text-center">
            {/* Current Coordinates Display */}
            <div className="mb-4 p-3 bg-gray-50 rounded border">
              <p className="text-sm text-gray-600 mb-1">Current coordinates:</p>
              <p className="text-sm font-medium text-gray-800">
                Latitude: {currentLatitude}, Longitude: {currentLongitude}
              </p>
            </div>

            {/* Coordinates Fields */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <TextField
                  label="Latitude"
                  placeholder="Click on map or enter manually"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  type="number"
                  step="any"
                  disabled={loading}
                  className="w-full"
                  required
                  error={!latitude.trim() && message?.type === "error"}
                  helperText={
                    !latitude.trim() && message?.type === "error"
                      ? "Latitude is required"
                      : ""
                  }
                />
              </div>
              <div>
                <TextField
                  label="Longitude"
                  placeholder="Click on map or enter manually"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  type="number"
                  step="any"
                  disabled={loading}
                  className="w-full"
                  required
                  error={!longitude.trim() && message?.type === "error"}
                  helperText={
                    !longitude.trim() && message?.type === "error"
                      ? "Longitude is required"
                      : ""
                  }
                />
              </div>
            </div>

            {/* Interactive Map */}
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Click on map to select coordinates
                </label>
              </div>
              <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200">
                <div ref={mapContainerRef} className="w-full h-full" />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Click anywhere on the map to set new coordinates, or enter them
                manually above
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            title="Cancel"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            title={"Update Site Coordinates"}
            variant="secondary"
            size="large"
            onClick={handleConfirm}
            disabled={loading || !isFormValid}
            endIcon={loading ? <Spin size="small" color="white" /> : undefined}
          />
        </div>
      </div>
    </div>
  );
};
