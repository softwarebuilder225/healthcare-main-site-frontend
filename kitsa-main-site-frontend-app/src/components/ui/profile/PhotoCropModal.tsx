import React, { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { LoadingOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

interface Point {
  x: number;
  y: number;
}

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PhotoCropModalProps {
  image: File;
  onCropComplete: (croppedImageBlob: Blob) => Promise<void>;
  onCancel: () => void;
  isUploading: boolean;
}

// Helper function to create image from file
const createImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Helper function to get cropped image
const getCroppedImg = async (
  imageSrc: string,
  pixelCrop: Area
): Promise<Blob> => {
  const image = new Image();
  image.src = imageSrc;

  return new Promise((resolve, reject) => {
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: false });

      if (!ctx) {
        reject(new Error("No 2d context"));
        return;
      }

      // Set canvas size to desired output size (square for profile photos)
      const outputSize = 400; // 400x400px output
      canvas.width = outputSize;
      canvas.height = outputSize;

      // Fill canvas with white background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, outputSize, outputSize);

      // Create circular clipping path
      ctx.beginPath();
      ctx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
      ctx.clip();

      // Draw cropped image within the circular clip
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        outputSize,
        outputSize
      );

      // Use WebP format with white background
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Canvas toBlob failed"));
          }
        },
        "image/webp",
        0.95 // Quality
      );
    };
    image.onerror = reject;
  });
};

export default function PhotoCropModal({
  image,
  onCropComplete,
  onCancel,
  isUploading,
}: PhotoCropModalProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [imageSrc, setImageSrc] = useState<string>("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Initialize image source
  React.useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
    };
    reader.readAsDataURL(image);
  }, [image]);

  const onCropChange = useCallback((crop: Point) => {
    setCrop(crop);
  }, []);

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom);
  }, []);

  const onCropAreaChange = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleSave = useCallback(async () => {
    try {
      if (!croppedAreaPixels || !imageSrc) {
        alert("Please wait for the image to load and adjust the crop area.");
        return;
      }

      const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      await onCropComplete(croppedImageBlob);
    } catch (e) {
      console.error("Error cropping image:", e);
      alert("Failed to crop image. Please try again.");
    }
  }, [croppedAreaPixels, imageSrc, onCropComplete]);

  if (!imageSrc) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="flex items-center justify-center">
            <LoadingOutlined className="text-2xl" />
            <span className="ml-2">Loading image...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        /* Ensure container is exactly 400x400px */
        .crop-container-wrapper > div[style*="400px"] {
          width: 400px !important;
          height: 400px !important;
        }
      `,
        }}
      />
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Crop Profile Photo</h3>
            <p className="text-sm text-gray-600">
              Drag to reposition and use the slider to zoom
            </p>
          </div>

          {/* Crop Area */}
          <div
            className="relative bg-gray-100 overflow-hidden crop-container-wrapper"
            style={{
              height: "400px",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              ref={containerRef}
              style={{
                width: "400px",
                height: "400px",
                position: "relative",
              }}
            >
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1} // Square aspect ratio for profile photos
                onCropChange={onCropChange}
                onZoomChange={onZoomChange}
                onCropComplete={onCropAreaChange}
                cropShape="round" // Circular crop shape
                showGrid={false}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="p-4 border-t border-gray-200">
            {/* Zoom Slider */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Zoom
              </label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                title="Cancel"
                variant="tertiary"
                size="large"
                onClick={onCancel}
                disabled={isUploading}
              />
              <Button
                type="button"
                title={isUploading ? "Uploading..." : "Save Photo"}
                variant="secondary"
                size="large"
                onClick={handleSave}
                disabled={isUploading}
                startIcon={isUploading ? <LoadingOutlined /> : undefined}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
