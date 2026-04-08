"use client";

import { useState, useRef, useEffect } from "react";
import {
  Image as ImageIcon,
  Video,
  FileText,
  PenLine,
  FlaskConical,
  Megaphone,
  Pencil,
  X,
  Plus,
  Copy,
  Trash2,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RichTextEditor from "@/components/ui/RichTextEditor";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { createPost, MediaItem, PostType } from "@/app/api/social/posts/write";
import { websiteGeneralFilterValues } from "@/app/api/common";
import { renderAsync } from "docx-preview";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { useAuth } from "@/components/contexts/AuthContext";
import TrialAnnouncementForm, {
  type TrialAnnouncementData,
  DEFAULT_TRIAL_DATA,
} from "./TrialAnnouncementForm";
import KitsaAnnouncementForm, {
  type KitsaAnnouncementData,
  DEFAULT_KITSA_DATA,
} from "./KitsaAnnouncementForm";

// ── Inline document preview helpers ─────────────────────────────────────────
const DocxPreview = ({ file }: { file: File }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    renderAsync(file, ref.current, undefined, {
      className: "docx",
      inWrapper: true,
      useBase64URL: true,
      ignoreWidth: true,
    }).catch((e) => console.error("[CreatePostModal] docx-preview:", e));
  }, [file]);
  return <div ref={ref} className="w-full h-full overflow-auto bg-white" />;
};

const PdfPreview = ({ file }: { file: File }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  if (!url) return null;
  return <iframe src={url} className="w-full h-full border-0" title={file.name} />;
};

/**
 * Thumbnail tile for a media file — handles image, video, PDF, and document
 * types with distinct visual treatments. Defined outside the modal component
 * so React never unmounts/remounts it on re-renders.
 */
const MediaThumbnail = ({ file, preview }: { file: File; preview: string }) => {
  if (!file) return null;

  // ── Image ────────────────────────────────────────────────────────────────
  if (file.type.startsWith("image/") && preview) {
    return (
      <img src={preview} alt="" className="w-full h-full object-cover" />
    );
  }

  // ── Video — show first frame + play overlay ───────────────────────────────
  if (file.type.startsWith("video/") && preview) {
    return (
      <div className="relative w-full h-full bg-black">
        <video
          src={preview}
          className="w-full h-full object-contain"
          muted
          playsInline
          preload="metadata"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-black/55 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white ml-0.5" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // ── Document / PDF ────────────────────────────────────────────────────────
  const ext = (file.name.split(".").pop() ?? "file").toUpperCase();
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isWord =
    file.name.toLowerCase().endsWith(".docx") ||
    file.name.toLowerCase().endsWith(".doc") ||
    file.type.includes("wordprocessingml") ||
    file.type.includes("msword");

  const bg = isPdf ? "bg-red-500" : isWord ? "bg-blue-600" : "bg-slate-500";
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");

  return (
    <div className={`w-full h-full ${bg} flex flex-col items-center justify-center gap-1.5 p-2`}>
      <FileText className="w-7 h-7 text-white/90 flex-shrink-0" />
      <span className="text-[10px] font-bold tracking-widest text-white bg-white/20 px-1.5 py-0.5 rounded">
        {ext}
      </span>
      <span className="text-[9px] text-white/75 text-center leading-tight line-clamp-2 w-full">
        {nameWithoutExt}
      </span>
    </div>
  );
};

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
  const { user } = useAuth();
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

  const [tagOptions, setTagOptions] = useState<{ label: string; value: string }[] | undefined>(undefined);
  const [categoryOptions, setCategoryOptions] = useState<{ label: string; value: string }[] | undefined>(undefined);

  // Fetch filter values once when the modal first opens
  const hasFetchedFilterValues = useRef(false);
  useEffect(() => {
    if (!isOpen || hasFetchedFilterValues.current) return;
    hasFetchedFilterValues.current = true;
    websiteGeneralFilterValues({ module: "trial_watch" })
      .then((data) => {
        if (data?.tags?.length) {
          setTagOptions(data.tags.map((t: string) => ({ label: t, value: t })));
        }
        if (data?.categories?.length) {
          setCategoryOptions(data.categories.map((c: string) => ({ label: c, value: c })));
        }
      })
      .catch((e) => console.error("[CreatePostModal] filter values:", e));
  }, [isOpen]);

  // ── Media editor step state ────────────────────────────────────────────────
  const [step, setStep] = useState<"compose" | "media">("compose");
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [stagedPreviews, setStagedPreviews] = useState<string[]>([]);
  const [stagedAltTexts, setStagedAltTexts] = useState<string[]>([]);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // True when the user has typed or added media — used to gate the discard prompt
  const hasChanges = (): boolean => {
    if (currentPostType === "general") {
      return getPlainText(content).trim().length > 0 || mediaFiles.length > 0;
    }
    if (currentPostType === "trial_announcement") {
      return (
        !!trialData.title?.trim() ||
        getPlainText(trialData.description || "").trim().length > 0
      );
    }
    if (currentPostType === "kitsa_announcement") {
      return (
        !!kitsaData.title?.trim() ||
        getPlainText(kitsaData.description || "").trim().length > 0
      );
    }
    return false;
  };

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

  // ── Open media editor (loads committed media into staged) ─────────────────
  const openMediaStep = () => {
    setStagedFiles([...mediaFiles]);
    setStagedPreviews([...mediaPreviews]);
    setStagedAltTexts([...mediaAltTexts]);
    setSelectedMediaIndex(Math.max(0, mediaFiles.length - 1));
    setStep("media");
  };

  // ── Media editor: Back — discard staged, return to compose ────────────────
  const handleMediaBack = () => {
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
    // Note: committed mediaFiles are untouched — no discard needed here
  };

  // ── Media editor: Next — commit staged, return to compose ─────────────────
  const handleMediaNext = () => {
    setMediaFiles([...stagedFiles]);
    setMediaPreviews([...stagedPreviews]);
    setMediaAltTexts([...stagedAltTexts]);
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
  };

  // ── Media editor: add files to staged ─────────────────────────────────────
  const handleStagedFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const available = 10 - stagedFiles.length;
    const toAdd = files.slice(0, available);
    if (files.length > available) showErrorToast("Maximum 10 media files allowed");

    toAdd.forEach((file) => {
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setStagedPreviews((prev) => [...prev, (ev.target?.result as string) ?? ""]);
        };
        reader.readAsDataURL(file);
      } else {
        setStagedPreviews((prev) => [...prev, ""]);
      }
    });

    setStagedFiles((prev) => {
      const updated = [...prev, ...toAdd];
      setSelectedMediaIndex(updated.length - 1);
      return updated;
    });
    setStagedAltTexts((prev) => [...prev, ...toAdd.map(() => "")]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Media editor: remove a staged item ────────────────────────────────────
  const removeStagedMedia = (index: number) => {
    setStagedFiles((prev) => prev.filter((_, i) => i !== index));
    setStagedPreviews((prev) => prev.filter((_, i) => i !== index));
    setStagedAltTexts((prev) => prev.filter((_, i) => i !== index));
    setSelectedMediaIndex((prev) =>
      Math.min(prev, Math.max(0, stagedFiles.length - 2))
    );
  };

  // ── Media editor: duplicate a staged item ─────────────────────────────────
  const duplicateStagedMedia = (index: number) => {
    setStagedFiles((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, prev[index]);
      return next;
    });
    setStagedPreviews((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, prev[index]);
      return next;
    });
    setStagedAltTexts((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, prev[index]);
      return next;
    });
    setSelectedMediaIndex(index + 1);
  };

  // ── Committed media: clear all from compose grid ──────────────────────────
  const clearAllMedia = () => {
    setMediaFiles([]);
    setMediaPreviews([]);
    setMediaAltTexts([]);
  };

  const handleSubmit = async () => {
    const isStructured =
      currentPostType === "trial_announcement" ||
      currentPostType === "kitsa_announcement";

    if (isStructured) {
      const d =
        currentPostType === "trial_announcement" ? trialData : kitsaData;
      if (!d.title?.trim() || !getPlainText(d.description || "").trim()) {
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
            getPlainText(trialData.description || "").trim()
              ? trialData.description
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
            getPlainText(kitsaData.description || "").trim()
              ? kitsaData.description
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

  const resetAndClose = () => {
    setContent("");
    setTrialData(DEFAULT_TRIAL_DATA);
    setKitsaData(DEFAULT_KITSA_DATA);
    setMediaFiles([]);
    setMediaPreviews([]);
    setMediaAltTexts([]);
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
    setCurrentPostType(postType || "general");
    setShowDiscardModal(false);
    onClose();
  };

  const handleClose = () => {
    if (isSubmitting) return;
    // If on the media step, just go back — no discard needed for staged-only files
    if (step === "media") {
      handleMediaBack();
      return;
    }
    if (hasChanges()) {
      setShowDiscardModal(true);
    } else {
      resetAndClose();
    }
  };

  // ── The hidden file input is shared by both steps ─────────────────────────
  // step="compose" → triggers open of media editor step
  // step="media"   → adds directly to staged

  return (
    <>
      {/* ── Hidden file input (shared) ── */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx"
        onChange={step === "media" ? handleStagedFileSelect : undefined}
        className="hidden"
      />

      {/* ════════════════════════════════════════════════════════════════
          STEP 1 — Compose
      ════════════════════════════════════════════════════════════════ */}
      <Modal
        isOpen={isOpen && step === "compose"}
        onClose={handleClose}
        title="Create Post"
        size="lg"
        disableBackdropClose={isSubmitting}
        disableEscapeClose={isSubmitting}
        footer={
          <div className="flex items-center justify-between">
            {/* Left: Photo / Video / Document icons */}
            <div className="flex items-center gap-1">
              {currentPostType === "general" && (
                <>
                  <button
                    type="button"
                    title="Photo"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    title="Video"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <Video className="w-4 h-4" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    title="Document"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Document</span>
                  </button>
                </>
              )}
            </div>

            {/* Right: Cancel + Post */}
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
                title="Post"
                size="default"
                className="!rounded-full px-6"
                onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  (currentPostType === "general"
                    ? !getPlainText(content).trim() && mediaFiles.length === 0
                    : currentPostType === "trial_announcement"
                      ? !trialData.title?.trim() ||
                      !getPlainText(trialData.description || "").trim()
                      : !kitsaData.title?.trim() ||
                      !getPlainText(kitsaData.description || "").trim())
                }
                endIcon={
                  isSubmitting ? <Spin size="small" color="white" /> : undefined
                }
              />
            </div>
          </div>
        }
      >
        <div className="space-y-4 p-4">
          {/* Post Type Selector */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Post type
            </p>
            <div className="flex flex-wrap gap-2">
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
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all disabled:opacity-50 ${active ? opt.activeClass : opt.inactiveClass
                      }`}
                  >
                    <opt.Icon className="w-4 h-4 flex-shrink-0" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form body */}
          <div className="px-1 max-h-[45vh] overflow-y-auto">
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
                tagOptions={tagOptions}
              />
            )}
            {currentPostType === "kitsa_announcement" && (
              <KitsaAnnouncementForm
                value={kitsaData}
                onChange={setKitsaData}
                disabled={isSubmitting}
                categoryOptions={categoryOptions}
              />
            )}
          </div>

          {/* Committed media grid — shown below content */}
          {mediaFiles.length > 0 && (
            <div className="relative">
              {/* Edit / Remove buttons */}
              <div className="absolute top-1 right-1 z-10 flex items-center gap-1">
                <button
                  type="button"
                  title="Edit media"
                  onClick={openMediaStep}
                  className="h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Remove all media"
                  onClick={clearAllMedia}
                  className="h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              {/* Thumbnail strip */}
              <div className="flex flex-wrap gap-2">
                {mediaPreviews.map((preview, i) => (
                  <div
                    key={i}
                    className="relative w-20 h-20 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0"
                  >
                    <MediaThumbnail file={mediaFiles[i]!} preview={preview} />
                    {/* +N overlay on the last visible tile when there are more */}
                    {i === 3 && mediaFiles.length > 4 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                        <span className="text-white text-sm font-bold">+{mediaFiles.length - 4}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* ════════════════════════════════════════════════════════════════
          STEP 2 — Media Editor
      ════════════════════════════════════════════════════════════════ */}
      <Modal
        isOpen={isOpen && step === "media"}
        onClose={handleMediaBack}
        title="Editor"
        size="xl"
        disableBackdropClose
        disableEscapeClose
        footer={
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="tertiary"
              title="Back"
              size="default"
              className="!rounded-full px-6 border border-gray-300 text-gray-700 hover:bg-gray-100"
              onClick={handleMediaBack}
            />
            <Button
              variant="secondary"
              title="Next"
              size="default"
              className="!rounded-full px-6"
              onClick={handleMediaNext}
              disabled={stagedFiles.length === 0}
            />
          </div>
        }
      >
        <div className="flex h-[60vh] min-h-[400px]">
          {/* ── Left: preview area ── */}
          <div className="flex-1 bg-[#f3f2ee] flex flex-col items-center justify-center overflow-hidden relative">
            {stagedFiles.length === 0 ? (
              /* Empty state */
              <div className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="w-32 h-32 opacity-80">
                  {/* Simple illustration */}
                  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="15" y="30" width="70" height="55" rx="4" fill="#c8e6c9" />
                    <rect x="25" y="20" width="70" height="55" rx="4" fill="#a5d6a7" />
                    <rect x="35" y="38" width="70" height="55" rx="4" fill="white" stroke="#90caf9" strokeWidth="1.5" />
                    <rect x="42" y="48" width="56" height="6" rx="3" fill="#90caf9" />
                    <rect x="42" y="58" width="40" height="4" rx="2" fill="#bbdefb" />
                    <rect x="42" y="66" width="48" height="4" rx="2" fill="#bbdefb" />
                    <circle cx="88" cy="95" r="12" fill="#f57c00" />
                    <path d="M84 95h8M88 91v8" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-800 mb-1">Select files to begin</p>
                  <p className="text-sm text-gray-500">Share images, videos, or documents in your post.</p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-full hover:bg-blue-700 transition-colors"
                >
                  Upload from computer
                </button>
              </div>
            ) : (
              /* File preview */
              (() => {
                const file = stagedFiles[selectedMediaIndex];
                const preview = stagedPreviews[selectedMediaIndex];

                if (file?.type.startsWith("video/") && preview) {
                  return (
                    <div className="w-full h-full flex items-center justify-center p-4">
                      <video
                        key={selectedMediaIndex}
                        src={preview}
                        controls
                        className="max-w-full max-h-full rounded-lg shadow-md"
                      />
                    </div>
                  );
                }

                if (file?.type.startsWith("image/") && preview) {
                  return (
                    <div className="w-full h-full flex items-center justify-center p-4">
                      <img
                        key={selectedMediaIndex}
                        src={preview}
                        alt=""
                        className="max-w-full max-h-full object-contain rounded-lg shadow-md"
                      />
                    </div>
                  );
                }

                const isPdf = file?.type === "application/pdf" || file?.name.endsWith(".pdf");
                const isDocx =
                  file?.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
                  file?.name.endsWith(".docx");

                if (isPdf && file) return <PdfPreview key={selectedMediaIndex} file={file} />;
                if (isDocx && file) return <DocxPreview key={selectedMediaIndex} file={file} />;

                return (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-gray-500">
                    <FileText className="w-16 h-16 text-gray-300" />
                    <span className="text-sm font-medium">{file?.name}</span>
                  </div>
                );
              })()
            )}


          </div>

          {/* ── Right: thumbnail strip + controls ── */}
          {stagedFiles.length > 0 && (
            <div className="w-48 flex-shrink-0 border-l border-gray-200 bg-white flex flex-col">
              {/* Counter */}
              <div className="px-3 pt-3 pb-2 text-xs text-gray-500 font-medium">
                {selectedMediaIndex + 1} of {stagedFiles.length}
              </div>

              {/* Thumbnails */}
              <div className="flex-1 overflow-y-auto px-3 space-y-2">
                {stagedPreviews.map((preview, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedMediaIndex(i)}
                    className={`relative w-full aspect-square rounded-lg overflow-hidden border-2 transition-colors ${i === selectedMediaIndex
                      ? "border-green-600"
                      : "border-transparent hover:border-gray-300"
                      }`}
                  >
                    <MediaThumbnail file={stagedFiles[i]} preview={preview} />
                    {/* File index label */}
                    <span className="absolute bottom-1 left-1 text-[10px] text-white bg-black/50 rounded px-1 leading-tight">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </button>
                ))}
              </div>

              {/* Strip controls */}
              <div className="px-3 py-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  title="Duplicate"
                  onClick={() => duplicateStagedMedia(selectedMediaIndex)}
                  disabled={stagedFiles.length >= 10}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Delete"
                  onClick={() => removeStagedMedia(selectedMediaIndex)}
                  className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Add more"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={stagedFiles.length >= 10}
                  className="p-1.5 rounded-full border-2 border-gray-400 text-gray-500 hover:border-gray-600 hover:text-gray-800 disabled:opacity-30 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
      {/* ── Discard confirmation ── */}
      <ConfirmModal
        isOpen={showDiscardModal}
        onClose={() => setShowDiscardModal(false)}
        onConfirm={resetAndClose}
        title="Discard post?"
        description="Are you sure you want to discard this post? Your changes will be lost."
        confirmText="Discard"
        cancelText="Keep editing"
      />
    </>
  );
};

export default CreatePostModal;
