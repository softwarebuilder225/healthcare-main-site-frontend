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
import TextField from "@/components/ui/TextField";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { createPost, MediaItem, PostType } from "@/app/api/social/posts/write";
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

export type PostDisplayType =
  | "general"
  | "trial_announcement"
  | "kitsa_announcement"
  | "repost";

export const POST_TYPE_OPTIONS: {
  type: PostDisplayType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
  inactiveClass: string;
}[] = [
  {
    type: "general",
    label: "General Post",
    Icon: PenLine,
    activeClass: "bg-gray-700 text-white border-gray-700",
    inactiveClass:
      "bg-white text-gray-600 border-gray-300 hover:border-gray-500 hover:text-gray-700",
  },
  {
    type: "trial_announcement",
    label: "Trial Announcement",
    Icon: FlaskConical,
    activeClass: "bg-blue-600 text-white border-blue-600",
    inactiveClass:
      "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600",
  },
  {
    type: "kitsa_announcement",
    label: "KITSA Announcement",
    Icon: Megaphone,
    activeClass: "bg-orange-500 text-white border-orange-500",
    inactiveClass:
      "bg-white text-gray-600 border-gray-300 hover:border-orange-400 hover:text-orange-600",
  },
];

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postType?: PostDisplayType;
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
  const [mediaAltTexts, setMediaAltTexts] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPostType, setCurrentPostType] = useState<PostDisplayType>(
    postType || "general"
  );
  const [trialData, setTrialData] =
    useState<TrialAnnouncementData>(DEFAULT_TRIAL_DATA);
  const [kitsaData, setKitsaData] =
    useState<KitsaAnnouncementData>(DEFAULT_KITSA_DATA);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCurrentPostType(postType || "general");
  }, [postType]);

  // Helper function to extract plain text from HTML
  const getPlainText = (html: string): string => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  // Determine post type based on selection
  const getPostType = (): PostType => {
    const map: Record<PostDisplayType, PostType> = {
      general: "general",
      trial_announcement: "trial_announcement",
      kitsa_announcement: "kitsa_announcement",
      repost: "repost",
    };
    return map[currentPostType] || "general";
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
    const newAltTexts: string[] = [];

    files.forEach((file) => {
      if (mediaFiles.length + newFiles.length >= 10) {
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

  const removeMedia = (index: number) => {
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
      if (!plainText.trim() && mediaFiles.length === 0) {
        showErrorToast("Please enter content or add media");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const media: MediaItem[] = mediaFiles.map((file, index) => ({
        file,
        media_type: getMediaType(file),
        alt_text: "",
        media_order: index,
      }));

      const structuredData =
        currentPostType === "trial_announcement" ? trialData : kitsaData;

      const postContent = isStructured
        ? currentPostType === "trial_announcement"
          ? [
              trialData.title?.trim()
                ? `<p><strong>${trialData.title.trim()}</strong></p>`
                : null,
              trialData.indication?.trim()
                ? `<p>Indication: ${trialData.indication.trim()}</p>`
                : null,
              trialData.description?.trim()
                ? `<p>${trialData.description.trim()}</p>`
                : null,
            ]
              .filter(Boolean)
              .join("")
          : [
              kitsaData.title?.trim()
                ? `<p><strong>${kitsaData.title.trim()}</strong></p>`
                : null,
              kitsaData.subtitle?.trim()
                ? `<p>${kitsaData.subtitle.trim()}</p>`
                : null,
              kitsaData.description?.trim()
                ? `<p>${kitsaData.description.trim()}</p>`
                : null,
            ]
              .filter(Boolean)
              .join("")
        : content;

      const postMetadata = isStructured
        ? {
            __kitsa_structured__: true,
            type: currentPostType,
            data: structuredData,
          }
        : undefined;

      await createPost({
        content: postContent,
        post_type: getPostType(),
        visibility: "public",
        media: media.length > 0 ? media : undefined,
        post_metadata: postMetadata,
      });

      // Reset form
      setContent("");
      setTrialData(DEFAULT_TRIAL_DATA);
      setKitsaData(DEFAULT_KITSA_DATA);
      setMediaFiles([]);
      setMediaPreviews([]);
      setMediaAltTexts([]);

      showSuccessToast("Post created successfully!");
      onClose();
      if (onPostCreated) onPostCreated();
    } catch (err: any) {
      showErrorToast(err.message || "Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setContent("");
      setTrialData(DEFAULT_TRIAL_DATA);
      setKitsaData(DEFAULT_KITSA_DATA);
      setMediaFiles([]);
      setMediaPreviews([]);
      setMediaAltTexts([]);
      setCurrentPostType(postType || "general");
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
        {/* Post Type Selector — LinkedIn style */}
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
                    setMediaFiles([]);
                    setMediaPreviews([]);
                    setMediaAltTexts([]);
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

        {/* Form body — switches based on post type */}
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

        {/* Media Preview */}
        {mediaPreviews.length > 0 && (
          <div className="space-y-4 px-1">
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
                    onClick={() => removeMedia(index)}
                  />
                </div>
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
            {currentPostType === "general" && (
              <>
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
              title={"Post"}
              size="default"
              className="!rounded-full px-6"
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                (currentPostType === "general"
                  ? !getPlainText(content).trim() && mediaFiles.length === 0
                  : currentPostType === "trial_announcement"
                  ? !trialData.title?.trim() || !trialData.description?.trim()
                  : !kitsaData.title?.trim() || !kitsaData.description?.trim())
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

export default CreatePostModal;
