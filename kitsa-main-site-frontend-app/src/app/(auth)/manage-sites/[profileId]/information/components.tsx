"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { EditOutlined } from "@ant-design/icons";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Icon } from "@iconify/react";

const isValidCoordinate = (value: any): boolean => {
  if (typeof value !== "number") return false;
  return !isNaN(value) && isFinite(value);
};
const isValidLatitude = (lat: number): boolean => {
  return isValidCoordinate(lat) && lat >= -90 && lat <= 90;
};
const isValidLongitude = (lng: number): boolean => {
  return isValidCoordinate(lng) && lng >= -180 && lng <= 180;
};

export const SiteLocationMap: React.FC<{
  latitude?: number;
  longitude?: number;
  siteName?: string;
  onEdit?: () => void;
}> = ({ latitude, longitude, siteName, onEdit }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  const validLatitude = latitude && isValidLatitude(latitude) ? latitude : null;
  const validLongitude =
    longitude && isValidLongitude(longitude) ? longitude : null;

  useEffect(() => {
    if (!mapContainerRef.current || !validLatitude || !validLongitude) return;
    const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!accessToken) {
      console.warn("Mapbox access token not found");
      return;
    }
    mapboxgl.accessToken = accessToken;

    try {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [validLongitude, validLatitude],
        zoom: 12,
        attributionControl: false,
      });
      mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");
      markerRef.current = new mapboxgl.Marker({ color: "#0E82FF", scale: 1.2 })
        .setLngLat([validLongitude, validLatitude])
        .addTo(mapRef.current);
      if (siteName) {
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<h3 class="font-semibold text-sm">${siteName}</h3>`
        );
        markerRef.current.setPopup(popup);
      }
    } catch (error) {
      console.error("Error initializing map:", error);
      return;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [validLatitude, validLongitude, siteName]);

  if (!validLatitude || !validLongitude) {
    return (
      <div className="w-full h-[250px] bg-gray-100 rounded-lg flex items-center justify-center relative group">
        <p className="text-gray-500 text-sm">
          {latitude !== undefined && longitude !== undefined
            ? "Invalid coordinates - please check latitude and longitude values"
            : "Location not available"}
        </p>
        {onEdit && (
          <button
            onClick={onEdit}
            className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors"
            title="Edit coordinates"
          >
            <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-[250px] rounded-lg overflow-hidden border border-gray-200 relative group">
      <div ref={mapContainerRef} className="w-full h-full" />
      {onEdit && (
        <button
          onClick={onEdit}
          className="absolute top-2 left-2 p-1 bg-white rounded-[5px] shadow-md hover:bg-gray-50 transition-colors z-10"
          title="Edit coordinates"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
    </div>
  );
};

// Simple image slider for Google Maps photos
export const SiteImageSlider: React.FC<{
  siteName?: string;
  photos: Array<{ photo_url?: string; photo_url_large?: string }>;
}> = ({ siteName, photos }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === photos.length - 1
          ? 0
          : prevIndex + 1
        : 0
    );
  }, [photos]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      photos && photos.length > 0
        ? prevIndex === 0
          ? photos.length - 1
          : prevIndex - 1
        : 0
    );
  }, [photos]);

  useEffect(() => {
    if (isAutoPlaying && photos && photos.length > 1) {
      intervalRef.current = setInterval(nextSlide, 4000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAutoPlaying, nextSlide, photos]);

  if (!photos || photos.length === 0) {
    return (
      <div className="relative w-full h-full">
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      </div>
    );
  }

  const active = photos[Math.min(currentIndex, photos.length - 1)];
  const imageUrl = active?.photo_url_large || active?.photo_url || "";

  return (
    <div className="relative w-full h-full group">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={siteName || "Site image"}
          className="w-full h-full object-cover rounded-[8px]"
        />
      ) : (
        <div className="w-full h-full bg-gray-100 rounded-[8px]" />
      )}

      {/* Navigation Arrows */}
      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
            aria-label="Previous image"
          >
            <Icon icon="tabler:chevron-left" className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
            aria-label="Next image"
          >
            <Icon icon="tabler:chevron-right" className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Play/Pause Button */}
      {photos.length > 1 && (
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
          aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"}
        >
          <Icon
            icon={isAutoPlaying ? "tabler:player-pause" : "tabler:player-play"}
            className="w-4 h-4"
          />
        </button>
      )}

      {/* Dots indicator */}
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? "bg-white" : "bg-white/50"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
