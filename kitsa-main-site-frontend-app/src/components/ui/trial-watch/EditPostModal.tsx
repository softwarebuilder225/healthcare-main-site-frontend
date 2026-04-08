"use client";

import { useState, useRef, useEffect } from "react";
import {
  Image as ImageIcon,
  Video,
  FileText,
  Pencil,
  X,
  Plus,
  Copy,
  Trash2,
} from "lucide-react";
import { renderAsync } from "docx-preview";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { editPost, MediaItem, PostType } from "@/app/api/social/posts/write";
import { websiteGeneralFilterValues } from "@/app/api/common";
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
import { type PostDisplayType } from "./CreatePostModal";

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
    }).catch((e) => console.error("[EditPostModal] docx-preview:", e));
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
  return <iframe src={`${url}#toolbar=0`} className="w-full h-full border-0" title={file.name} />;
};

const UrlPdfPreview = ({ url }: { url: string }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  useEffect(() => {
    // CloudFront authenticated URLs must be fetched via the document proxy so
    // the server-side auth cookies are forwarded. A bare iframe src against a
    // CloudFront URL fails because the browser has no access to the auth token.
    const needsProxy = url.includes("cloudfront.net");
    const fetchUrl = needsProxy
      ? `/api/proxy/document-proxy?url=${encodeURIComponent(url)}`
      : url;
    let objectUrl: string | null = null;
    fetch(fetchUrl, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`Document proxy returned ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((e) => console.error("[EditPostModal] url-pdf-preview:", e));
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);
  if (!blobUrl) return null;
  return <iframe src={`${blobUrl}#toolbar=0`} className="w-full h-full border-0" title="document" />;
};

const UrlDocxPreview = ({ url }: { url: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";
    setError(false);
    fetch(url)
      .then((res) => res.blob())
      .then((blob) =>
        renderAsync(blob, ref.current!, undefined, {
          className: "docx",
          inWrapper: true,
          useBase64URL: true,
          ignoreWidth: true,
        })
      )
      .catch((e) => {
        console.error("[EditPostModal] url-docx-preview:", e);
        setError(true);
      });
  }, [url]);
  if (error) return (
    <div className="flex flex-col items-center gap-3 text-gray-500">
      <FileText className="w-16 h-16 text-gray-300" />
      <span className="text-sm font-medium">DOCX</span>
      <span className="text-xs text-gray-400">(Preview not available for this file type)</span>
    </div>
  );
  return <div ref={ref} className="w-full h-full overflow-auto bg-white" />;
};

// ── Thumbnail tile for the right-hand strip ─────────────────────────────────
const StagedThumbnail = ({ item }: { item: StagedItem }) => {
  if (item.kind === "existing") {
    const { media_type, media_url } = item.media;
    if (media_type === "image") {
      return <img src={media_url} alt="" className="w-full h-full object-cover" />;
    }
    if (media_type === "video") {
      return (
        <div className="relative w-full h-full bg-black">
          <video src={media_url} className="w-full h-full object-contain" muted playsInline preload="metadata" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full bg-black/55 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white ml-0.5" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            </div>
          </div>
        </div>
      );
    }
    const isPdf = media_type === "pdf";
    const bg = isPdf ? "bg-red-500" : "bg-blue-600";
    const ext = media_type.toUpperCase();
    return (
      <div className={`w-full h-full ${bg} flex flex-col items-center justify-center gap-1.5 p-2`}>
        <FileText className="w-7 h-7 text-white/90 flex-shrink-0" />
        <span className="text-[10px] font-bold tracking-widest text-white bg-white/20 px-1.5 py-0.5 rounded">{ext}</span>
      </div>
    );
  }

  // kind === "new"
  const { file, preview } = item;
  if (file.type.startsWith("image/") && preview) {
    return <img src={preview} alt="" className="w-full h-full object-cover" />;
  }
  if (file.type.startsWith("video/") && preview) {
    return (
      <div className="relative w-full h-full bg-black">
        <video src={preview} className="w-full h-full object-contain" muted playsInline preload="metadata" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-black/55 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white ml-0.5" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          </div>
        </div>
      </div>
    );
  }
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
      <span className="text-[10px] font-bold tracking-widest text-white bg-white/20 px-1.5 py-0.5 rounded">{ext}</span>
      <span className="text-[9px] text-white/75 text-center leading-tight line-clamp-2 w-full">{nameWithoutExt}</span>
    </div>
  );
};

interface ExistingMedia {
  media_id: number;
  media_url: string;
  media_type: "image" | "video" | "pdf" | "document";
  alt_text?: string;
  media_order?: number;
}

// A staged item is either an already-uploaded file (tracked by media_id) or a
// brand-new local File the user just picked. Using a union lets the Editor modal
// manage both in one list.
type StagedItem =
  | { kind: "existing"; media: ExistingMedia }
  | { kind: "new"; file: File; preview: string };

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  postUqId: string;
  initialContent: string;
  initialPostType?: PostDisplayType;
  initialPostMetadata?: any;
  initialMedia?: ExistingMedia[];
  onPostUpdated?: (updated?: { content: string; post_metadata?: Record<string, any> }) => void;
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
  // Convert plain-text (\n\n separated) content to proper HTML paragraphs for Tiptap.
  // Posts created before Tiptap was introduced may be stored as plain text.
  const normalizeToHtml = (raw: string): string => {
    if (!raw) return "";
    const hasBlockTags = /<(p|div|br|h[1-6]|ul|ol|li|blockquote)\b/i.test(raw);
    if (hasBlockTags) return raw;
    return raw
      .split(/\n{2,}/)
      .map((para) =>
        para.trim() === "" ? "<p></p>" : `<p>${para.trim()}</p>`
      )
      .join("");
  };

  const [content, setContent] = useState(() => normalizeToHtml(initialContent));
  const [currentPostType, setCurrentPostType] =
    useState<PostDisplayType>(initialPostType);

  const [trialData, setTrialData] = useState<TrialAnnouncementData>(() => {
    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "trial_announcement"
    ) {
      const data = initialPostMetadata.data as TrialAnnouncementData;
      return { ...DEFAULT_TRIAL_DATA, ...data, description: normalizeToHtml(data.description || "") };
    }
    return DEFAULT_TRIAL_DATA;
  });
  const [kitsaData, setKitsaData] = useState<KitsaAnnouncementData>(() => {
    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "kitsa_announcement"
    ) {
      const data = initialPostMetadata.data as KitsaAnnouncementData;
      return { ...DEFAULT_KITSA_DATA, ...data, description: normalizeToHtml(data.description || "") };
    }
    return DEFAULT_KITSA_DATA;
  });

  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [newMediaPreviews, setNewMediaPreviews] = useState<string[]>([]);
  const [existingMedia, setExistingMedia] =
    useState<ExistingMedia[]>(initialMedia);
  const [removedMediaIds, setRemovedMediaIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      .catch((e) => console.error("[EditPostModal] filter values:", e));
  }, [isOpen]);

  // ── Media editor step state ────────────────────────────────────────────────
  const [step, setStep] = useState<"compose" | "media">("compose");
  const [stagedItems, setStagedItems] = useState<StagedItem[]>([]);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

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
    setContent(normalizeToHtml(initialContent));
    setCurrentPostType(initialPostType);
    setExistingMedia(initialMedia);
    setRemovedMediaIds([]);
    setNewMediaFiles([]);
    setNewMediaPreviews([]);
    setStep("compose");
    setStagedItems([]);
    setSelectedMediaIndex(0);

    if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "trial_announcement"
    ) {
      const data = initialPostMetadata.data as TrialAnnouncementData;
      setTrialData({ ...DEFAULT_TRIAL_DATA, ...data, description: normalizeToHtml(data.description || "") });
      setKitsaData(DEFAULT_KITSA_DATA);
    } else if (
      initialPostMetadata?.__kitsa_structured__ &&
      initialPostMetadata.type === "kitsa_announcement"
    ) {
      const data = initialPostMetadata.data as KitsaAnnouncementData;
      setKitsaData({ ...DEFAULT_KITSA_DATA, ...data, description: normalizeToHtml(data.description || "") });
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

  const removeExistingMedia = (mediaId: number) => {
    setExistingMedia((prev) => prev.filter((m) => m.media_id !== mediaId));
    setRemovedMediaIds((prev) => [...prev, mediaId]);
  };

  // ── Open media editor — loads ALL media (existing + new) into staged ───────
  const openMediaStep = () => {
    const items: StagedItem[] = [
      ...existingMedia.map((m) => ({ kind: "existing" as const, media: m })),
      ...newMediaFiles.map((file, i) => ({
        kind: "new" as const,
        file,
        preview: newMediaPreviews[i] ?? "",
      })),
    ];
    setStagedItems(items);
    setSelectedMediaIndex(items.length > 0 ? items.length - 1 : 0);
    setStep("media");
  };

  // ── Media editor: Back — discard staged, return to compose ────────────────
  const handleMediaBack = () => {
    setStagedItems([]);
    setStep("compose");
  };

  // ── Media editor: Next — reconcile staged back into existing/new state ───────
  const handleMediaNext = () => {
    const keptExisting = stagedItems
      .filter((s): s is Extract<StagedItem, { kind: "existing" }> => s.kind === "existing")
      .map((s) => s.media);

    const newlyRemovedIds = existingMedia
      .filter((m) => !keptExisting.some((k) => k.media_id === m.media_id))
      .map((m) => m.media_id);

    const newItems = stagedItems.filter(
      (s): s is Extract<StagedItem, { kind: "new" }> => s.kind === "new"
    );

    setExistingMedia(keptExisting);
    setRemovedMediaIds((prev) => Array.from(new Set([...prev, ...newlyRemovedIds])));
    setNewMediaFiles(newItems.map((s) => s.file));
    setNewMediaPreviews(newItems.map((s) => s.preview));
    setStagedItems([]);
    setStep("compose");
  };

  // ── Media editor: add files to staged ─────────────────────────────────────
  const handleStagedFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const available = 10 - stagedItems.length;
    const toAdd = files.slice(0, available);
    if (files.length > available) showErrorToast("Maximum 10 media files allowed");

    const newItems: StagedItem[] = toAdd.map((file) => ({
      kind: "new" as const,
      file,
      preview:
        file.type.startsWith("image/") || file.type.startsWith("video/")
          ? URL.createObjectURL(file)
          : "",
    }));

    setStagedItems((prev) => {
      const updated = [...prev, ...newItems];
      setSelectedMediaIndex(updated.length - 1);
      return updated;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Media editor: remove a staged item ────────────────────────────────────
  const removeStagedMedia = (index: number) => {
    setStagedItems((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      setSelectedMediaIndex((curr) => Math.min(curr, Math.max(0, updated.length - 1)));
      return updated;
    });
  };

  // ── Media editor: duplicate a staged item (only "new" files can be duped) ────
  const duplicateStagedMedia = (index: number) => {
    const item = stagedItems[index];
    if (!item || item.kind !== "new") return;
    setStagedItems((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, { ...item });
      setSelectedMediaIndex(index + 1);
      return next;
    });
  };

  // ── Committed new media: clear all ────────────────────────────────────────
  const clearAllNewMedia = () => {
    setNewMediaFiles([]);
    setNewMediaPreviews([]);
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
            getPlainText(currentStructuredData.description || "").trim()
              ? currentStructuredData.description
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
            getPlainText(currentStructuredData.description || "").trim()
              ? currentStructuredData.description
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
      if (onPostUpdated) onPostUpdated({ content: postContent, post_metadata: postMetadata });
    } catch (err: any) {
      showErrorToast(err.message || "Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    if (step === "media") {
      handleMediaBack();
      return;
    }
    onClose();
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
      return !trialData.title?.trim() || !getPlainText(trialData.description || "").trim();
    }
    return !kitsaData.title?.trim() || !getPlainText(kitsaData.description || "").trim();
  };

  return (
    <>
      {/* ── Hidden file input (shared by both steps) ── */}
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
        title="Edit Post"
        size="lg"
        disableBackdropClose={isSubmitting}
        disableEscapeClose={isSubmitting}
        footer={
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {currentPostType === "general" && (
                <>
                  <button
                    type="button"
                    title="Photo"
                    onClick={openMediaStep}
                    disabled={isSubmitting || existingMedia.length + newMediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    title="Video"
                    onClick={openMediaStep}
                    disabled={isSubmitting || existingMedia.length + newMediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <Video className="w-4 h-4" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    title="Document"
                    onClick={openMediaStep}
                    disabled={isSubmitting || existingMedia.length + newMediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-colors disabled:opacity-40 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Document</span>
                  </button>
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
        }
      >
        <div className="space-y-4 p-2">
          {/* Form Body — editor scrolls internally, modal itself stays still */}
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

          {/* Combined media grid — shows existing + new, opens Editor to manage */}
          {(existingMedia.length > 0 || newMediaFiles.length > 0) && (
            <div className="relative px-1">
              {/* Edit overlay button */}
              <div className="absolute top-0 right-1 z-10 flex items-center gap-1">
                <button
                  type="button"
                  title="Edit media"
                  onClick={openMediaStep}
                  disabled={isSubmitting}
                  className="h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 disabled:opacity-40 transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {/* Existing media thumbnails */}
                {existingMedia.map((m, i) => {
                  const total = existingMedia.length + newMediaFiles.length;
                  return (
                    <div
                      key={`ex-${m.media_id}`}
                      className="relative w-20 h-20 rounded-lg border border-gray-200 bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center"
                    >
                      {m.media_type === "video" ? (
                        <video src={m.media_url} className="w-full h-full object-contain" />
                      ) : m.media_type === "image" ? (
                        <img src={m.media_url} alt={m.alt_text || ""} className="w-full h-full object-contain" />
                      ) : (
                        <div className="flex flex-col items-center gap-1 p-1">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <span className="text-[10px] text-gray-500 text-center leading-tight line-clamp-2">{m.media_type.toUpperCase()}</span>
                        </div>
                      )}
                      {i === 3 && total > 4 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                          <span className="text-white text-sm font-bold">+{total - 4}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* New media thumbnails (only shown if not already hidden by +N) */}
                {existingMedia.length < 4 && newMediaPreviews.map((preview, i) => {
                  const total = existingMedia.length + newMediaFiles.length;
                  const globalIdx = existingMedia.length + i;
                  return (
                    <div
                      key={`new-${i}`}
                      className="relative w-20 h-20 rounded-lg border border-gray-200 bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center"
                    >
                      {preview ? (
                        newMediaFiles[i]?.type.startsWith("video/") ? (
                          <video src={preview} className="w-full h-full object-contain" />
                        ) : (
                          <img src={preview} alt="" className="w-full h-full object-contain" />
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-1 p-1">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <span className="text-[10px] text-gray-500 text-center leading-tight line-clamp-2">{newMediaFiles[i]?.name}</span>
                        </div>
                      )}
                      {globalIdx === 3 && total > 4 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                          <span className="text-white text-sm font-bold">+{total - 4}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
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
              disabled={stagedItems.length === 0}
            />
          </div>
        }
      >
        <div className="flex h-[60vh] min-h-[400px]">
          {/* ── Left: preview area ── */}
          <div className="flex-1 bg-[#f3f2ee] flex flex-col items-center justify-center overflow-hidden relative">
            {stagedItems.length === 0 ? (
              /* Empty state */
              <div className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="w-32 h-32 opacity-80">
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
              <div className="w-full h-full flex items-center justify-center p-4">
                {(() => {
                  const item = stagedItems[selectedMediaIndex];
                  if (!item) return null;

                  if (item.kind === "existing") {
                    const { media_type, media_url, alt_text } = item.media;
                    if (media_type === "video") {
                      return <video key={selectedMediaIndex} src={media_url} controls className="max-w-full max-h-full rounded-lg shadow-md" />;
                    }
                    if (media_type === "image") {
                      return <img key={selectedMediaIndex} src={media_url} alt={alt_text || ""} className="max-w-full max-h-full object-contain rounded-lg shadow-md" />;
                    }
                    if (media_type === "pdf") {
                      // PDFs can be rendered inline in an iframe
                      return <UrlPdfPreview key={selectedMediaIndex} url={media_url} />;
                    }
                    // document (docx, etc.) — fetch the remote file and render via docx-preview
                    return <UrlDocxPreview key={selectedMediaIndex} url={media_url} />;
                  }

                  // kind === "new"
                  const { file, preview } = item;
                  if (file.type.startsWith("video/") && preview) {
                    return <video key={selectedMediaIndex} src={preview} controls className="max-w-full max-h-full rounded-lg shadow-md" />;
                  }
                  if (file.type.startsWith("image/") && preview) {
                    return <img key={selectedMediaIndex} src={preview} alt="" className="max-w-full max-h-full object-contain rounded-lg shadow-md" />;
                  }
                  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
                  const isDocx =
                    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
                    file.name.toLowerCase().endsWith(".docx");
                  if (isPdf) return <PdfPreview key={selectedMediaIndex} file={file} />;
                  if (isDocx) return <DocxPreview key={selectedMediaIndex} file={file} />;
                  return (
                    <div className="flex flex-col items-center gap-3 text-gray-500">
                      <FileText className="w-16 h-16 text-gray-300" />
                      <span className="text-sm font-medium">{file.name}</span>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* ── Right: thumbnail strip + controls ── */}
          {stagedItems.length > 0 && (
            <div className="w-48 flex-shrink-0 border-l border-gray-200 bg-white flex flex-col">
              {/* Counter */}
              <div className="px-3 pt-3 pb-2 text-xs text-gray-500 font-medium">
                {selectedMediaIndex + 1} of {stagedItems.length}
              </div>

              {/* Thumbnails */}
              <div className="flex-1 overflow-y-auto px-3 space-y-2">
                {stagedItems.map((item, i) => {
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedMediaIndex(i)}
                      className={`relative w-full aspect-square rounded-lg overflow-hidden border-2 transition-colors ${i === selectedMediaIndex
                          ? "border-green-600"
                          : "border-transparent hover:border-gray-300"
                        }`}
                    >
                      <StagedThumbnail item={item} />
                      {/* Badge: "saved" for existing, nothing extra for new */}
                      {item.kind === "existing" && (
                        <span className="absolute top-1 right-1 text-[9px] text-white bg-green-600/80 rounded px-1 leading-tight">saved</span>
                      )}
                      <span className="absolute bottom-1 left-1 text-[10px] text-white bg-black/50 rounded px-1 leading-tight">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Strip controls */}
              <div className="px-3 py-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  title="Duplicate (new files only)"
                  onClick={() => duplicateStagedMedia(selectedMediaIndex)}
                  disabled={stagedItems.length >= 10 || stagedItems[selectedMediaIndex]?.kind !== "new"}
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
                  disabled={stagedItems.length >= 10}
                  className="p-1.5 rounded-full border-2 border-gray-400 text-gray-500 hover:border-gray-600 hover:text-gray-800 disabled:opacity-30 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default EditPostModal;
