"use client";
import React, { useState } from "react";
import {
  CloseOutlined,
  PlusOutlined,
  UploadOutlined,
  CameraOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import ProfileImage from "@/components/ui/ProfileImage";
import Spin from "@/components/ui/Spin";
import { showErrorToast } from "@/components/ui/Toast";
import { SiteProfilePhoto } from "@/types/sites/profile";

interface PhotoManagementProps {
  photos: SiteProfilePhoto[];
  maxPhotos?: number;
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (photoId: string | number) => Promise<void>;
  onReorder?: (photos: number[]) => Promise<void>;
  onDeleteAll?: () => Promise<void>;
  isUploading?: boolean;
  isDeleting?: boolean;
  uploadLabel?: string;
}

// --- Sortable Photo Item ---
interface SortablePhotoItemProps {
  photo: SiteProfilePhoto;
  index: number;
  isDeleting: boolean;
  isDragDisabled: boolean;
  onDelete: (photoId: string | number) => Promise<void>;
}

const SortablePhotoItem: React.FC<SortablePhotoItemProps> = ({
  photo,
  index,
  isDeleting,
  isDragDisabled,
  onDelete,
}) => {
  const id = String(photo.photo_id ?? index);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: isDragDisabled });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group flex-shrink-0 w-36 h-36 rounded-lg overflow-hidden border-2 border-gray-200 ${isDragDisabled
          ? "cursor-not-allowed"
          : "cursor-grab active:cursor-grabbing"
        }`}
      {...attributes}
      {...(isDragDisabled ? {} : listeners)}
    >
      <ProfileImage
        src={photo.medium_url || photo.thumbnail_url || ""}
        alt={photo.title || `Photo ${index + 1}`}
        fallbackSrc="/images/site_placeholder.png"
        className="w-full h-full object-cover"
      />

      {/* Full-cover hover overlay */}
      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

      {/* Primary badge — primary photo only */}
      {photo.is_primary ? (
        <div className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded pointer-events-none z-10">
          Primary
        </div>
      ) : (
        /* photo_id badge — all non-primary photos */
        <div className="absolute top-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded pointer-events-none z-10">
          {photo.photo_id}
        </div>
      )}

      {/* Delete button — top-right corner, visible on hover */}
      <button
        className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-opacity-80 z-10"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(photo.photo_id!);
        }}
        disabled={isDeleting}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <CloseOutlined style={{ fontSize: 11 }} />
      </button>
    </div>
  );
};

// --- Add Photo Button Item ---
interface AddPhotoButtonProps {
  disabled: boolean;
  isUploading: boolean;
  uploadLabel: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const AddPhotoButton: React.FC<AddPhotoButtonProps> = ({
  disabled,
  uploadLabel,
  onChange,
}) => (
  <div className="flex-shrink-0 w-36 h-36">
    <input
      type="file"
      id="photo-upload-inline"
      multiple
      accept="image/*"
      onChange={onChange}
      disabled={disabled}
      className="hidden"
    />
    <label
      htmlFor="photo-upload-inline"
      className={`w-full h-full flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-sm transition-colors
        ${disabled
          ? "border-gray-200 text-gray-300 cursor-not-allowed"
          : "border-blue-300 text-blue-500 cursor-pointer hover:border-blue-500 hover:bg-blue-50"
        }`}
    >
      <PlusOutlined style={{ fontSize: 20 }} />
      <span className="text-xs text-center px-1">{uploadLabel}</span>
    </label>
  </div>
);

// --- Main Component ---
export const PhotoManagement: React.FC<PhotoManagementProps> = ({
  photos = [],
  maxPhotos = 10,
  onUpload,
  onDelete,
  onReorder,
  onDeleteAll,
  isUploading = false,
  isDeleting = false,
  uploadLabel = "Add Photo",
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [orderedPhotos, setOrderedPhotos] =
    useState<SiteProfilePhoto[]>(photos);
  const [isSaving, setIsSaving] = useState(false);
  const [hasReorderChange, setHasReorderChange] = useState(false);

  // Keep orderedPhotos in sync when photos prop changes
  React.useEffect(() => {
    setOrderedPhotos(photos);
    setHasReorderChange(false);
  }, [photos]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = orderedPhotos.findIndex(
      (p, i) => String(p.photo_id ?? i) === active.id
    );
    const newIndex = orderedPhotos.findIndex(
      (p, i) => String(p.photo_id ?? i) === over.id
    );

    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(orderedPhotos, oldIndex, newIndex);
    setOrderedPhotos(newOrder);
    setHasReorderChange(true);
  };

  const handleSaveOrder = async () => {
    try {
      setIsSaving(true);
      await onReorder?.(orderedPhotos.map((p) => p.id));
      setHasReorderChange(false);
    } catch {
      showErrorToast("Failed to save photo order");
      setOrderedPhotos(photos); // revert on error
      setHasReorderChange(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const totalPhotos = orderedPhotos.length + files.length;
    if (totalPhotos > maxPhotos) {
      showErrorToast(
        `You can upload a maximum of ${maxPhotos} photos. You currently have ${orderedPhotos.length}.`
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

  const sortableIds = orderedPhotos.map((p, i) => String(p.photo_id ?? i));
  const canAddMore = orderedPhotos.length < maxPhotos;
  const isDragDisabled = isUploading || isSaving;

  return (
    <div className="w-full">
      {/* Header — action buttons aligned right */}
      <div className="flex justify-between items-center mb-4 gap-2">
        {/* Left side — photo count */}
        <span className="text-sm text-gray-500">
          {orderedPhotos.length} of {maxPhotos} photos
        </span>

        {/* Right side — status indicators + actions */}
        <div className="flex items-center gap-2">
          {isUploading && (
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <Spin size="small" />
              Uploading...
            </span>
          )}
          {hasReorderChange && onReorder && (
            <Button
              title={isSaving ? "Saving..." : "Save Order"}
              variant="secondary"
              size="medium"
              onClick={handleSaveOrder}
              disabled={isSaving || isUploading}
              endIcon={
                isSaving ? <Spin size="small" color="white" /> : undefined
              }
            />
          )}
          {orderedPhotos.length > 0 && onDeleteAll && (
            <Button
              title="Delete All"
              variant="tertiary"
              size="medium"
              onClick={onDeleteAll}
              startIcon={<DeleteOutlined />}
              className="text-red-600 hover:text-red-700"
              disabled={isDeleting || isSaving || isUploading}
            />
          )}
        </div>
      </div>

      {/* Photo grid */}
      {orderedPhotos.length === 0 && !canAddMore ? (
        <div className="text-center py-8 text-gray-500">
          <CameraOutlined className="text-4xl mb-2" />
          <p>No photos uploaded yet</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-5 gap-4">
              {orderedPhotos.map((photo, index) => (
                <SortablePhotoItem
                  key={String(photo.photo_id ?? index)}
                  photo={photo}
                  index={index}
                  isDeleting={isDeleting}
                  isDragDisabled={isDragDisabled}
                  onDelete={onDelete}
                />
              ))}

              {/* Inline Add Photo button at the end */}
              {canAddMore && (
                <AddPhotoButton
                  disabled={isUploading || isSaving}
                  isUploading={isUploading}
                  uploadLabel={uploadLabel}
                  onChange={handleFileSelect}
                />
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Upload confirmation modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={handleCancelUpload}
        title="Upload Photos"
        size="md"
        disableBackdropClose={isUploading}
        disableEscapeClose={isUploading}
        footer={
          <div className="flex gap-3 w-full">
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
        }
      >
        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-blue-50 border border-blue-100">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-blue-500 flex-shrink-0 shadow-sm">
            <CameraOutlined style={{ fontSize: 15 }} />
          </span>
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-800">{selectedFiles.length}</span> file{selectedFiles.length !== 1 ? "s" : ""} ready to upload
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 divide-y divide-gray-100 max-h-52 overflow-y-auto">
          {selectedFiles.map((file, index) => (
            <div key={index} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-8 h-8 rounded-md bg-blue-100 text-blue-500 flex items-center justify-center flex-shrink-0 text-[10px] font-bold uppercase">
                {file.name.split(".").pop()}
              </span>
              <span className="text-sm text-gray-700 truncate">{file.name}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default PhotoManagement;
