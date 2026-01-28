"use client";

import { useState, useRef } from "react";
import { Image as ImageIcon, Video, FileText, XCircle } from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { createPost, MediaItem, PostType } from "@/app/api/social/posts/write";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postType?: "video" | "photo" | "article" | "general";
  onPostCreated?: () => void;
}

const CreatePostModal = ({
  isOpen,
  onClose,
  postType = "general",
  onPostCreated,
}: CreatePostModalProps) => {
  const [content, setContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Determine post type based on button clicked
  const getPostType = (): PostType => {
    // Map UI choices to backend PostType values
    if (postType === "article") return "publication";
    // For now, video/photo/general all map to a standard general post
    return "general";
  };

  // Determine media type from file
  const getMediaType = (file: File): "image" | "video" | "pdf" | "document" => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type === "application/pdf") return "pdf";
    return "document";
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newFiles: File[] = [];
    const newPreviews: string[] = [];

    files.forEach((file) => {
      if (mediaFiles.length + newFiles.length >= 10) {
        showErrorToast("Maximum 10 media files allowed");
        return;
      }

      newFiles.push(file);

      // Create preview for images and videos
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setMediaPreviews((prev) => [...prev, result]);
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith("video/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setMediaPreviews((prev) => [...prev, result]);
        };
        reader.readAsDataURL(file);
      } else {
        newPreviews.push("");
      }
    });

    setMediaFiles((prev) => [...prev, ...newFiles]);
    if (newPreviews.length > 0) {
      setMediaPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!content.trim() && mediaFiles.length === 0) {
      showErrorToast("Please enter content or add media");
      return;
    }

    setIsSubmitting(true);

    try {
      const media: MediaItem[] = mediaFiles.map((file, index) => ({
        file,
        media_type: getMediaType(file),
        media_order: index,
      }));

      await createPost({
        content: content.trim(),
        post_type: getPostType(),
        visibility: "public",
        media: media.length > 0 ? media : undefined,
      });

      // Reset form
      setContent("");
      setMediaFiles([]);
      setMediaPreviews([]);

      showSuccessToast("Post created successfully!");

      // Close modal and refresh feed
      onClose();
      if (onPostCreated) {
        onPostCreated();
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setContent("");
      setMediaFiles([]);
      setMediaPreviews([]);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Post"
      size="lg"
      disableBackdropClose={isSubmitting}
      disableEscapeClose={isSubmitting}
    >
      <div className="space-y-6 p-2">
        {/* Content TextField */}
        <div className="px-1 pt-1">
          <TextField
            multiple
            rows={5}
            variant="secondary"
            fullWidth
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={10000}
            showCounter
            className="rounded-2xl bg-gray-50"
            disabled={isSubmitting}
          />
        </div>

        {/* Media Preview */}
        {mediaPreviews.length > 0 && (
          <div className="grid grid-cols-2 gap-3 px-1">
            {mediaPreviews.map((preview, index) => (
              <div key={index} className="relative group">
                {preview ? (
                  <>
                    {mediaFiles[index].type.startsWith("image/") ? (
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    ) : mediaFiles[index].type.startsWith("video/") ? (
                      <video
                        src={preview}
                        className="w-full h-32 object-cover rounded-lg"
                        controls
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-8 h-8 text-gray-400" />
                        <span className="ml-2 text-sm text-gray-600">
                          {mediaFiles[index].name}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-8 h-8 text-gray-400" />
                    <span className="ml-2 text-sm text-gray-600">
                      {mediaFiles[index].name}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => removeMedia(index)}
                  disabled={isSubmitting}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* File Input (hidden) */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isSubmitting}
        />

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-1 px-1">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Button
              variant="tertiary"
              size="small"
              title="Photo"
              className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              startIcon={<ImageIcon className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting || mediaFiles.length >= 10}
            />
            <Button
              variant="tertiary"
              size="small"
              title="Video"
              className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              startIcon={<Video className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting || mediaFiles.length >= 10}
            />
            <Button
              variant="tertiary"
              size="small"
              title="Document"
              className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              startIcon={<FileText className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting || mediaFiles.length >= 10}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="tertiary"
              title="Cancel"
              size="default"
              className="!border-none !rounded-full px-5 text-gray-600 hover:bg-gray-100"
              onClick={handleClose}
              disabled={isSubmitting}
            />
            <Button
              variant="secondary"
              title={"Post"}
              size="default"
              className="!rounded-full px-6"
              onClick={handleSubmit}
              disabled={isSubmitting || (!content.trim() && mediaFiles.length === 0)}
              endIcon={
                isSubmitting ? <Spin size="small" color="white" /> : undefined
              }
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CreatePostModal;

