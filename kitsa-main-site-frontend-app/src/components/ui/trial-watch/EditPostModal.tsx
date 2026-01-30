"use client";

import { useState, useRef, useEffect } from "react";
import { Image as ImageIcon, Video, FileText } from "lucide-react";
import { DeleteOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import TextField from "@/components/ui/TextField";
import { editPost, MediaItem } from "@/app/api/social/posts/write";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    post_uq_id: string;
    content: string;
    tags?: string[];
    media?: {
      media_id: number;
      media_type: string;
      filename: string;
      original_url: string;
      thumbnail_url?: string | null;
      medium_url?: string | null;
      alt_text?: string | null;
    }[];
  };
  onPostUpdated?: () => void;
}

const EditPostModal = ({
  isOpen,
  onClose,
  post,
  onPostUpdated,
}: EditPostModalProps) => {
  const [content, setContent] = useState("");
  const [existingMedia, setExistingMedia] = useState(post.media || []);
  const [existingMediaAltTexts, setExistingMediaAltTexts] = useState<Record<number, string>>({});
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [mediaAltTexts, setMediaAltTexts] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form with post data
  useEffect(() => {
    if (isOpen && post) {
      setContent(post.content || "");
      setExistingMedia(post.media || []);
      // Initialize alt texts for existing media
      const altTextsMap: Record<number, string> = {};
      post.media?.forEach((media) => {
        altTextsMap[media.media_id] = media.alt_text || "";
      });
      setExistingMediaAltTexts(altTextsMap);
      setMediaFiles([]);
      setMediaPreviews([]);
      setMediaAltTexts([]);
    }
  }, [isOpen, post]);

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
    const newAltTexts: string[] = [];

    files.forEach((file) => {
      const totalMedia = existingMedia.length + mediaFiles.length + newFiles.length;
      if (totalMedia >= 10) {
        showErrorToast("Maximum 10 media files allowed");
        return;
      }

      newFiles.push(file);
      newAltTexts.push(""); // Initialize empty alt text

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
    setMediaAltTexts((prev) => [...prev, ...newAltTexts]);
    if (newPreviews.length > 0) {
      setMediaPreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeExistingMedia = (mediaId: number) => {
    setExistingMedia((prev) => prev.filter((m) => m.media_id !== mediaId));
    setExistingMediaAltTexts((prev) => {
      const updated = { ...prev };
      delete updated[mediaId];
      return updated;
    });
  };

  const updateExistingMediaAltText = (mediaId: number, value: string) => {
    setExistingMediaAltTexts((prev) => ({
      ...prev,
      [mediaId]: value,
    }));
  };

  const removeNewMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaPreviews((prev) => prev.filter((_, i) => i !== index));
    setMediaAltTexts((prev) => prev.filter((_, i) => i !== index));
  };

  const updateAltText = (index: number, value: string) => {
    setMediaAltTexts((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!content.trim() && existingMedia.length === 0 && mediaFiles.length === 0) {
      showErrorToast("Please enter content or add media");
      return;
    }

    // Validate that all new media items have alt text
    if (mediaFiles.length > 0) {
      const missingAltText = mediaAltTexts.some((altText, index) => !altText.trim());
      if (missingAltText) {
        showErrorToast("Please provide alt text for all new media files");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const deleteMediaIds = post.media
        ?.filter((m) => !existingMedia.some((em) => em.media_id === m.media_id))
        .map((m) => m.media_id) || [];

      const addMedia: MediaItem[] = mediaFiles.map((file, index) => ({
        file,
        media_type: getMediaType(file),
        alt_text: mediaAltTexts[index].trim(),
        media_order: existingMedia.length + index,
      }));

      await editPost({
        post_uq_id: post.post_uq_id,
        content: content.trim(),
        tags: post.tags,
        delete_media_ids: deleteMediaIds.length > 0 ? deleteMediaIds : undefined,
        add_media: addMedia.length > 0 ? addMedia : undefined,
      });

      // Reset form
      setContent("");
      setExistingMedia([]);
      setMediaFiles([]);
      setMediaPreviews([]);
      setMediaAltTexts([]);

      showSuccessToast("Post updated successfully!");

      // Close modal and refresh feed
      onClose();
      if (onPostUpdated) {
        onPostUpdated();
      }
    } catch (err: any) {
      showErrorToast(err.message || "Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setContent("");
      setExistingMedia([]);
      setExistingMediaAltTexts({});
      setMediaFiles([]);
      setMediaPreviews([]);
      setMediaAltTexts([]);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Post"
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

        {/* Existing Media */}
        {existingMedia.length > 0 && (
          <div className="space-y-4 px-1">
            {existingMedia.map((media) => (
              <div key={media.media_id} className="space-y-2">
                <div className="flex items-start gap-2">
                  {media.media_type === "image" ? (
                    <img
                      src={media.medium_url || media.thumbnail_url || media.original_url}
                      alt={media.alt_text || media.filename}
                      className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : media.media_type === "video" ? (
                    <video
                      src={media.original_url}
                      className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                      controls
                    />
                  ) : (
                    <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-8 h-8 text-gray-400" />
                      <span className="ml-2 text-sm text-gray-600">
                        {media.filename}
                      </span>
                    </div>
                  )}
                  <DeleteOutlined
                    className="text-red-500 cursor-pointer hover:text-red-600"
                    onClick={() => removeExistingMedia(media.media_id)}
                  />
                </div>
                <TextField
                  variant="secondary"
                  fullWidth
                  placeholder="Enter alt text"
                  value={existingMediaAltTexts[media.media_id] || ""}
                  onChange={(e) => updateExistingMediaAltText(media.media_id, e.target.value)}
                  disabled={isSubmitting}
                  className="rounded-lg"
                />
              </div>
            ))}
          </div>
        )}

        {/* New Media Preview */}
        {mediaPreviews.length > 0 && (
          <div className="space-y-4 px-1">
            <div className="text-sm font-medium text-gray-700">New Media</div>
            {mediaPreviews.map((preview, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-start gap-2">
                  {preview ? (
                    <>
                      {mediaFiles[index].type.startsWith("image/") ? (
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                        />
                      ) : mediaFiles[index].type.startsWith("video/") ? (
                        <video
                          src={preview}
                          className="w-32 h-32 object-cover rounded-lg flex-shrink-0"
                          controls
                        />
                      ) : (
                        <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-8 h-8 text-gray-400" />
                          <span className="ml-2 text-sm text-gray-600">
                            {mediaFiles[index].name}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-8 h-8 text-gray-400" />
                      <span className="ml-2 text-sm text-gray-600">
                        {mediaFiles[index].name}
                      </span>
                    </div>
                  )}
                  <DeleteOutlined
                    className="text-red-500 cursor-pointer hover:text-red-600"
                    onClick={() => removeNewMedia(index)}
                  />
                </div>
                <TextField
                  variant="secondary"
                  fullWidth
                  placeholder="Enter alt text (required)"
                  value={mediaAltTexts[index] || ""}
                  onChange={(e) => updateAltText(index, e.target.value)}
                  disabled={isSubmitting}
                  className="rounded-lg"
                  required
                />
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
              disabled={
                isSubmitting ||
                existingMedia.length + mediaFiles.length >= 10
              }
            />
            <Button
              variant="tertiary"
              size="small"
              title="Video"
              className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              startIcon={<Video className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={
                isSubmitting ||
                existingMedia.length + mediaFiles.length >= 10
              }
            />
            <Button
              variant="tertiary"
              size="small"
              title="Document"
              className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
              startIcon={<FileText className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={
                isSubmitting ||
                existingMedia.length + mediaFiles.length >= 10
              }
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
              title="Update"
              size="default"
              className="!rounded-full px-6"
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                (!content.trim() &&
                  existingMedia.length === 0 &&
                  mediaFiles.length === 0) ||
                (mediaFiles.length > 0 &&
                  mediaAltTexts.some((altText) => !altText.trim()))
              }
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

export default EditPostModal;

