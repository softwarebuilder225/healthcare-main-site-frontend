"use client";

import { useState, useRef, useEffect } from "react";
import {
  Image as ImageIcon,
  Video,
  FileText,
  PenLine,
  FlaskConical,
  Megaphone,
} from "lucide-react";
import { DeleteOutlined } from "@ant-design/icons";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { editPost, MediaItem, PostType } from "@/app/api/social/posts/write";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import TrialAnnouncementForm, {
  type TrialAnnouncementData,
  DEFAULT_TRIAL_DATA,
} from "./TrialAnnouncementForm";
import KitsaAnnouncementForm, {
  type KitsaAnnouncementData,
  DEFAULT_KITSA_DATA,
} from "./KitsaAnnouncementForm";
import { POST_TYPE_OPTIONS, type PostDisplayType } from "./CreatePostModal";

interface ExistingMedia {
  media_id: number;
  media_url: string;
  media_type: "image" | "video" | "pdf" | "document";
  alt_text?: string;
  media_order?: number;
}

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postUqId: string;
  initialContent: string;
  initialPostType?: PostDisplayType;
  initialPostMetadata?: any;
  initialMedia?: ExistingMedia[];
  onPostUpdated?: () => void;
}

const EditPostModal = ({
  isOpen,
  onClose,
  postUqId,
  initialContent,
  initialPostType = "general",
  initialPostMetadata,
  initialMedia = [],
  onPostUpdated,
}: EditPostModalProps) => {
  const [content, setContent] = useState(initialContent);
  const [currentPostType, setCurrentPostType] =
    useState<PostDisplayType>(initialPostType);

  const [trialData, setTrialData] = useState<TrialAnnouncementData>(() => {
    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "trial_announcement"
    ) {
      return { ...DEFAULT_TRIAL_DATA, ...initialPostMetadata.data };
    }
    return DEFAULT_TRIAL_DATA;
  });
  const [kitsaData, setKitsaData] = useState<KitsaAnnouncementData>(() => {
    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "kitsa_announcement"
    ) {
      return { ...DEFAULT_KITSA_DATA, ...initialPostMetadata.data };
    }
    return DEFAULT_KITSA_DATA;
  });

  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [newMediaPreviews, setNewMediaPreviews] = useState<string[]>([]);
  const [existingMedia, setExistingMedia] =
    useState<ExistingMedia[]>(initialMedia);
  const [removedMediaIds, setRemovedMediaIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Only reset when the modal transitions from closed → open ──────────────
  // Using a ref to track previous open state avoids re-running when array/object
  // props get new references on every parent render (which would cause an infinite loop).
  const prevIsOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (!justOpened) return;

    // Reset all state from current props when modal opens
    setContent(initialContent);
    setCurrentPostType(initialPostType);
    setExistingMedia(initialMedia);
    setRemovedMediaIds([]);
    setNewMediaFiles([]);
    setNewMediaPreviews([]);

    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "trial_announcement"
    ) {
      setTrialData({ ...DEFAULT_TRIAL_DATA, ...initialPostMetadata.data });
      setKitsaData(DEFAULT_KITSA_DATA);
    } else if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "kitsa_announcement"
    ) {
      setKitsaData({ ...DEFAULT_KITSA_DATA, ...initialPostMetadata.data });
      setTrialData(DEFAULT_TRIAL_DATA);
    } else {
      setTrialData(DEFAULT_TRIAL_DATA);
      setKitsaData(DEFAULT_KITSA_DATA);
    }
    // Intentionally omitting prop dependencies — we only want to run on open transition,
    // not every time parent re-renders with new array/object references.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const getPlainText = (html: string): string => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  const getPostType = (): PostType => {
    const map: Record<PostDisplayType, PostType> = {
      general: "general",
      trial_announcement: "trial_announcement",
      kitsa_announcement: "kitsa_announcement",
      repost: "repost",
    };
    return map[currentPostType] || "general";
  };

  const getMediaType = (file: File): "image" | "video" | "pdf" | "document" => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type === "application/pdf") return "pdf";
    return "document";
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalExisting = existingMedia.length + newMediaFiles.length;

    files.forEach((file) => {
      if (totalExisting + newMediaFiles.length >= 10) {
        showErrorToast("Maximum 10 media files allowed");
        return;
      }

      setNewMediaFiles((prev) => [...prev, file]);

      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setNewMediaPreviews((prev) => [...prev, result]);
        };
        reader.readAsDataURL(file);
      } else {
        setNewMediaPreviews((prev) => [...prev, ""]);
      }
    });

    // Reset input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeExistingMedia = (mediaId: number) => {
    setExistingMedia((prev) => prev.filter((m) => m.media_id !== mediaId));
    setRemovedMediaIds((prev) => [...prev, mediaId]);
  };

  const removeNewMedia = (index: number) => {
    setNewMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setNewMediaPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const isStructured =
      currentPostType === "trial_announcement" ||
      currentPostType === "kitsa_announcement";

    if (isStructured) {
      const d =
        currentPostType === "trial_announcement" ? trialData : kitsaData;
      if (!d.title?.trim() || !d.description?.trim()) {
        showErrorToast(
          "Please fill in the required fields (title and description)"
        );
        return;
      }
    } else {
      const plainText = getPlainText(content);
      if (
        !plainText.trim() &&
        existingMedia.length === 0 &&
        newMediaFiles.length === 0
      ) {
        showErrorToast("Please enter content or add media");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const newMedia: MediaItem[] = newMediaFiles.map((file, index) => ({
        file,
        media_type: getMediaType(file),
        alt_text: "",
        media_order: existingMedia.length + index,
      }));

      // Snapshot the current structured data at submit time
      const currentStructuredData =
        currentPostType === "trial_announcement"
          ? { ...trialData }
          : { ...kitsaData };

      const postContent = isStructured
        ? currentPostType === "trial_announcement"
          ? [
              currentStructuredData.title?.trim()
                ? `<p><strong>${(
                    currentStructuredData as TrialAnnouncementData
                  ).title!.trim()}</strong></p>`
                : null,
              (
                currentStructuredData as TrialAnnouncementData
              ).indication?.trim()
                ? `<p>Indication: ${(
                    currentStructuredData as TrialAnnouncementData
                  ).indication!.trim()}</p>`
                : null,
              currentStructuredData.description?.trim()
                ? `<p>${currentStructuredData.description!.trim()}</p>`
                : null,
            ]
              .filter(Boolean)
              .join("")
          : [
              currentStructuredData.title?.trim()
                ? `<p><strong>${currentStructuredData.title!.trim()}</strong></p>`
                : null,
              (currentStructuredData as KitsaAnnouncementData).subtitle?.trim()
                ? `<p>${(
                    currentStructuredData as KitsaAnnouncementData
                  ).subtitle!.trim()}</p>`
                : null,
              currentStructuredData.description?.trim()
                ? `<p>${currentStructuredData.description!.trim()}</p>`
                : null,
            ]
              .filter(Boolean)
              .join("")
        : content;

      const postMetadata = isStructured
        ? {
            __kitsa_structured__: true as const,
            type: currentPostType as
              | "trial_announcement"
              | "kitsa_announcement",
            data: currentStructuredData,
          }
        : undefined;

      console.log("isStructured:", isStructured);
      console.log("currentPostType:", currentPostType);
      console.log("currentStructuredData:", currentStructuredData);
      console.log("postMetadata:", postMetadata);

      await editPost({
        post_uq_id: postUqId,
        content: postContent,
        post_type: getPostType(),
        add_media: newMedia.length > 0 ? newMedia : undefined,
        delete_media_ids:
          removedMediaIds.length > 0 ? removedMediaIds : undefined,
        ...(postMetadata !== undefined && { post_metadata: postMetadata }),
      });

      showSuccessToast("Post updated successfully!");
      onClose();
      if (onPostUpdated) onPostUpdated();
    } catch (err: any) {
      showErrorToast(err.message || "Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  const isSubmitDisabled = () => {
    if (isSubmitting) return true;
    if (currentPostType === "general") {
      return (
        !getPlainText(content).trim() &&
        existingMedia.length === 0 &&
        newMediaFiles.length === 0
      );
    }
    if (currentPostType === "trial_announcement") {
      return !trialData.title?.trim() || !trialData.description?.trim();
    }
    return !kitsaData.title?.trim() || !kitsaData.description?.trim();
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
        {/* Post Type Selector */}
        <div className="px-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Post type
          </p>
          <div className="flex gap-3">
            {POST_TYPE_OPTIONS.map((opt) => {
              const active = currentPostType === opt.type;
              return (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => {
                    if (opt.type === currentPostType) return;
                    setCurrentPostType(opt.type);
                    setContent("");
                    setTrialData(DEFAULT_TRIAL_DATA);
                    setKitsaData(DEFAULT_KITSA_DATA);
                    setNewMediaFiles([]);
                    setNewMediaPreviews([]);
                  }}
                  disabled={isSubmitting}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all disabled:opacity-50 ${
                    active ? opt.activeClass : opt.inactiveClass
                  }`}
                >
                  <opt.Icon className="w-4 h-4 flex-shrink-0" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Body */}
        <div className="px-1 max-h-[55vh] overflow-y-auto pr-1">
          {currentPostType === "general" && (
            <RichTextEditor
              value={content}
              onChange={(html) => setContent(html)}
              placeholder="What's on your mind?"
              maxLength={10000}
              showCounter
              disabled={isSubmitting}
            />
          )}
          {currentPostType === "trial_announcement" && (
            <TrialAnnouncementForm
              value={trialData}
              onChange={setTrialData}
              disabled={isSubmitting}
            />
          )}
          {currentPostType === "kitsa_announcement" && (
            <KitsaAnnouncementForm
              value={kitsaData}
              onChange={setKitsaData}
              disabled={isSubmitting}
            />
          )}
        </div>

        {/* Existing Media */}
        {existingMedia.length > 0 && (
          <div className="space-y-3 px-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Current media
            </p>
            <div className="flex flex-wrap gap-3">
              {existingMedia.map((media) => (
                <div key={media.media_id} className="relative">
                  {media.media_type === "image" ? (
                    <img
                      src={media.media_url}
                      alt={media.alt_text || "Media"}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  ) : media.media_type === "video" ? (
                    <video
                      src={media.media_url}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center gap-1">
                      <FileText className="w-6 h-6 text-gray-400" />
                      <span className="text-xs text-gray-500 text-center px-1 truncate w-full">
                        {media.media_type.toUpperCase()}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeExistingMedia(media.media_id)}
                    disabled={isSubmitting}
                    className="absolute -top-1.5 -right-1.5 bg-white rounded-full shadow p-0.5 hover:bg-red-50 disabled:opacity-50"
                  >
                    <DeleteOutlined className="text-red-500 text-xs" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New Media Previews */}
        {newMediaPreviews.length > 0 && (
          <div className="space-y-3 px-1">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              New media
            </p>
            <div className="flex flex-wrap gap-3">
              {newMediaPreviews.map((preview, index) => (
                <div key={index} className="relative">
                  {preview ? (
                    newMediaFiles[index]?.type.startsWith("image/") ? (
                      <img
                        src={preview}
                        alt={`New media ${index + 1}`}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    ) : (
                      <video
                        src={preview}
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    )
                  ) : (
                    <div className="w-24 h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center gap-1">
                      <FileText className="w-6 h-6 text-gray-400" />
                      <span className="text-xs text-gray-500 text-center px-1 truncate w-full">
                        {newMediaFiles[index]?.name}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeNewMedia(index)}
                    disabled={isSubmitting}
                    className="absolute -top-1.5 -right-1.5 bg-white rounded-full shadow p-0.5 hover:bg-red-50 disabled:opacity-50"
                  >
                    <DeleteOutlined className="text-red-500 text-xs" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden File Input */}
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
            {currentPostType === "general" && (
              <>
                <Button
                  variant="tertiary"
                  size="small"
                  title="Photo"
                  className="border-none rounded-full !px-3 !py-1.5 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
                  startIcon={<ImageIcon className="w-4 h-4" />}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={
                    isSubmitting ||
                    existingMedia.length + newMediaFiles.length >= 10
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
                    existingMedia.length + newMediaFiles.length >= 10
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
                    existingMedia.length + newMediaFiles.length >= 10
                  }
                />
              </>
            )}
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
              title="Save"
              size="default"
              className="!rounded-full px-6"
              onClick={handleSubmit}
              disabled={isSubmitDisabled()}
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
