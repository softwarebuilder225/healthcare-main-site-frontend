"use client";
import React, { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { EditOutlined } from "@ant-design/icons";
import SiteImageSlider from "@/components/ui/SiteImageSlider";
import SiteLocationMap from "@/components/ui/SiteLocationMap";
import { isValidLatitude, isValidLongitude } from "@/utils";

interface PhotosProps {
  photos?: any[];
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
  className?: string;
}

const Photos: React.FC<PhotosProps> = ({
  photos = [],
  latitude,
  longitude,
  siteName,
  onEdit,
  className = "",
}) => {
  // Check if coordinates are valid
  const hasValidCoordinates = useMemo(() => {
    return (
      latitude !== undefined &&
      longitude !== undefined &&
      isValidLatitude(latitude) &&
      isValidLongitude(longitude)
    );
  }, [latitude, longitude]);

  // Determine initial tab: if coordinates exist, show map first; otherwise show gallery
  const [showMap, setShowMap] = useState(hasValidCoordinates);
  const hasPhotos = photos && photos.length > 0;

  return (
    <div className={`w-full h-[350px] relative ${className}`}>
      {/* Toggle Buttons */}
      <div className="flex gap-2 mb-3">
        {hasPhotos && (
          <button
            onClick={() => setShowMap(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              !showMap
                ? "bg-blue-100 text-blue-700 border border-blue-200"
                : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
            }`}
          >
            <Icon icon="tabler:photo" className="w-3 h-3 mr-1 inline" />
            Gallery
          </button>
        )}
        {hasValidCoordinates && (
          <button
            onClick={() => setShowMap(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              showMap
                ? "bg-blue-100 text-blue-700 border border-blue-200"
                : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
            }`}
          >
            <Icon icon="tabler:map-pin" className="w-3 h-3 mr-1 inline" />
            Map
          </button>
        )}
      </div>

      {/* Edit Icon - Only show on Gallery tab */}
      {!showMap && hasPhotos && onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-12 right-0 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10 bg-white/80 rounded-md"
          title="Edit photos"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}

      {/* Conditional Rendering */}
      {hasPhotos ? (
        <>
          {showMap && hasValidCoordinates ? (
            <SiteLocationMap
              latitude={latitude}
              longitude={longitude}
              siteName={siteName}
              height="h-[250px]"
              disableZoom={true}
              removeButtons={true}
            />
          ) : (
            <SiteImageSlider
              siteName={siteName}
              photos={photos}
              showOverlay={true}
              showDots={true}
              showCounter={true}
              pauseOnHover={true}
            />
          )}
        </>
      ) : hasValidCoordinates ? (
        <SiteLocationMap
          latitude={latitude}
          longitude={longitude}
          siteName={siteName}
          height="h-[250px]"
          disableZoom={true}
          removeButtons={true}
        />
      ) : (
        <div className="w-full h-[360px] bg-gray-100 rounded-lg flex items-center justify-center">
          <p className="text-gray-500 text-sm">No photos or map available</p>
        </div>
      )}
    </div>
  );
};

export default Photos;
