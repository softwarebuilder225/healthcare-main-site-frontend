"use client";
import React from "react";
import { CloseOutlined } from "@ant-design/icons";
import PhotoManagement from "@/components/ui/site-finder/PhotoManagement";
import Button from "@/components/ui/Button";
import { SiteProfilePhoto } from "@/types/sites/profile";

interface EditPhotosModalProps {
  isOpen: boolean;
  onClose: () => void;
  photos?: SiteProfilePhoto[];
  maxPhotos?: number;
  onUploadPhotos?: (files: File[]) => Promise<void>;
  onDeletePhoto?: (photoId: string | number) => Promise<void>;
  onSetPrimaryPhoto?: (photoId: string | number) => Promise<void>;
  onDeleteAllPhotos?: () => Promise<void>;
  onReorderPhotos?: (photos: number[]) => Promise<void>;
  isUploadingPhotos?: boolean;
  isDeletingPhotos?: boolean;
  isSettingPrimary?: boolean;
}

export default function EditPhotosModal({
  isOpen,
  onClose,
  photos = [],
  maxPhotos = 10,
  onUploadPhotos,
  onDeletePhoto,
  onSetPrimaryPhoto,
  onDeleteAllPhotos,
  onReorderPhotos,
  isUploadingPhotos = false,
  isDeletingPhotos = false,
  isSettingPrimary = false,
}: EditPhotosModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Edit Photos</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Close"
          >
            <CloseOutlined style={{ fontSize: "20px" }} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {/* Photo Management Section */}
          {onUploadPhotos && (
            <PhotoManagement
              photos={photos}
              maxPhotos={maxPhotos}
              onUpload={onUploadPhotos}
              onDelete={onDeletePhoto || (() => Promise.resolve())}
              onReorder={onReorderPhotos || (() => Promise.resolve())}
              // onSetPrimary={onSetPrimaryPhoto}
              onDeleteAll={onDeleteAllPhotos}
              isUploading={isUploadingPhotos}
              isDeleting={isDeletingPhotos}
              // isSettingPrimary={isSettingPrimary}
            />
          )}
        </div>
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={isUploadingPhotos || isDeletingPhotos}
          />
        </div>
      </div>
    </div>
  );
}
