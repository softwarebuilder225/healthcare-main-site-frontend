"use client";
import React from "react";
import PhotoManagement from "@/components/ui/site-finder/PhotoManagement";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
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
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Photos"
      size="xl"
      bodyClassName="p-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            title="Close"
            variant="tertiary"
            size="large"
            onClick={onClose}
            disabled={isUploadingPhotos || isDeletingPhotos}
          />
        </div>
      }
    >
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
    </Modal>
  );
}
