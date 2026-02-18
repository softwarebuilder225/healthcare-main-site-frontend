"use client";
import React, { useState } from "react";
import {
  DeleteOutlined,
  PlusOutlined,
  UploadOutlined,
  CameraOutlined,
  StarOutlined,
} from "@ant-design/icons";
import Button from "@/components/ui/Button";
import ProfileImage from "@/components/ui/ProfileImage";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";

interface Photo {
  photo_id?: string | number;
  medium_url?: string;
  thumbnail_url?: string;
  title?: string;
  is_primary?: boolean;
}

interface PhotoManagementProps {
  photos: Photo[];
  maxPhotos?: number;
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (photoId: string | number) => Promise<void>;
  onSetPrimary?: (photoId: string | number) => Promise<void>;
  onDeleteAll?: () => Promise<void>;
  isUploading?: boolean;
  isDeleting?: boolean;
  isSettingPrimary?: boolean;
  uploadLabel?: string;
}

export const PhotoManagement: React.FC<PhotoManagementProps> = ({
  photos = [],
  maxPhotos = 10,
  onUpload,
  onDelete,
  onSetPrimary,
  onDeleteAll,
  isUploading = false,
  isDeleting = false,
  isSettingPrimary = false,
  uploadLabel = "Add Photos",
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const totalPhotos = photos.length + files.length;
    if (totalPhotos > maxPhotos) {
      showErrorToast(
        `You can upload a maximum of ${maxPhotos} photos. You currently have ${photos.length}.`
      );
      return;
    }

    setSelectedFiles(files);
    setShowUploadModal(true);
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    try {
      await onUpload(selectedFiles);
      setSelectedFiles([]);
      setShowUploadModal(false);
    } catch (error) {
      console.error("Failed to upload photos:", error);
    }
  };

  const handleCancelUpload = () => {
    setSelectedFiles([]);
    setShowUploadModal(false);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-medium text-gray-800">
          Photos ({photos.length}/{maxPhotos})
        </h3>
        <div className="flex gap-2">
          <input
            type="file"
            id="photo-upload"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            disabled={photos.length >= maxPhotos || isUploading}
            className="hidden"
          />
          <label
            htmlFor="photo-upload"
            className={`flex items-center gap-2 px-4 py-2 text-white shadow-[0px_3px_12px_0px_rgba(0,0,0,0.2)] rounded-[26px] text-sm cursor-pointer ${photos.length >= maxPhotos || isUploading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#007BFF] hover:bg-[#1677ff]"
              }`}
          >
            <PlusOutlined />
            {photos.length >= maxPhotos
              ? `Max Photos (${maxPhotos}/${maxPhotos})`
              : uploadLabel}
          </label>
          {photos.length > 0 && onDeleteAll && (
            <Button
              title="Delete All"
              variant="tertiary"
              size="medium"
              onClick={onDeleteAll}
              startIcon={<DeleteOutlined />}
              className="text-red-600 hover:text-red-700"
              disabled={isDeleting}
            />
          )}
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <CameraOutlined className="text-4xl mb-2" />
          <p>No photos uploaded yet</p>
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {photos.map((photo: any, index: number) => (
            <div
              key={photo.photo_id || index}
              className="relative group flex-shrink-0 w-32 h-32 rounded-lg overflow-hidden"
            >
              <ProfileImage
                src={photo.medium_url || photo.thumbnail_url || ""}
                alt={photo.title || `Photo ${index + 1}`}
                fallbackSrc="/images/profile.png"
                className="w-full h-full object-cover"
              />
              {photo.is_primary && (
                <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                  Primary
                </div>
              )}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                {!photo.is_primary && onSetPrimary && (
                  <Button
                    title="Make as Primary"
                    variant="tertiary"
                    size="small"
                    onClick={() => onSetPrimary(photo.photo_id)}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    disabled={isSettingPrimary || isDeleting}
                  />
                )}
                <Button
                  title="Delete"
                  variant="tertiary"
                  size="small"
                  onClick={() => onDelete(photo.photo_id)}
                  className="bg-red-600 text-white hover:bg-red-700"
                  disabled={isDeleting || isSettingPrimary}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Upload Photos</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                Selected {selectedFiles.length} file(s)
              </p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="text-sm text-gray-700">
                    {file.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                title="Cancel"
                variant="tertiary"
                onClick={handleCancelUpload}
                className="flex-1"
                disabled={isUploading}
              />
              <Button
                title={isUploading ? "Uploading..." : "Upload"}
                variant="secondary"
                onClick={handleUpload}
                disabled={isUploading}
                endIcon={
                  isUploading ? (
                    <Spin size="small" color="white" />
                  ) : (
                    <UploadOutlined />
                  )
                }
                className="flex-1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoManagement;
