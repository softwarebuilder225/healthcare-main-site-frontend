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
  Eye,
  Edit2,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RichTextEditor from "@/components/ui/RichTextEditor";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { createPost, MediaItem } from "@/app/api/social/posts/write";
import { renderAsync } from "docx-preview";
import { showErrorToast, showSuccessToast } from "@/components/ui/Toast";
import Spin from "@/components/ui/Spin";
import { useAuth } from "@/components/contexts/AuthContext";

import DynamicPostForm from "../template-engine/DynamicPostForm";
import DynamicPostCard from "../template-engine/DynamicPostCard";
import TemplateTypeSelector from "../template-engine/TemplateTypeSelector";
import PreviewMediaGrid from "./PreviewMediaGrid";
import type { PreviewMediaItem } from "./PreviewMediaGrid";
import { SYSTEM_TEMPLATES, mergeSystemTemplateConfigs } from "@/constants/system-templates";
import { listPostTemplates } from "@/app/api/social/templates";
import type {
  PostTemplate,
  PostBlockValue,
  StructuredPostV2,
  DataBoxValue,
} from "@/types/post-template";
import { initBlockValues } from "@/types/post-template";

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
  return <div ref={ref} className="w-full h-full overflow-auto bg-card" />;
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

const MediaThumbnail = ({ file, preview }: { file: File; preview: string }) => {
  if (!file) return null;

  if (file.type.startsWith("image/") && preview) {
    return <img src={preview} alt="" className="w-full h-full object-cover" />;
  }

  if (file.type.startsWith("video/") && preview) {
    return (
      <div className="relative w-full h-full bg-black">
        <video src={preview} className="w-full h-full object-contain" muted playsInline preload="metadata" />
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

  const ext = (file.name.split(".").pop() ?? "file").toUpperCase();
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isWord =
    file.name.toLowerCase().endsWith(".docx") ||
    file.name.toLowerCase().endsWith(".doc") ||
    file.type.includes("wordprocessingml") ||
    file.type.includes("msword");

  const bg = isPdf ? "bg-red-500" : isWord ? "bg-primary" : "bg-slate-500";
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");

  return (
    <div className={`w-full h-full ${bg} flex flex-col items-center justify-center gap-1.5 p-2`}>
      <FileText className="w-7 h-7 text-white/90 flex-shrink-0" />
      <span className="text-[10px] font-bold tracking-widest text-white bg-card/20 px-1.5 py-0.5 rounded">
        {ext}
      </span>
      <span className="text-[9px] text-white/75 text-center leading-tight line-clamp-2 w-full">
        {nameWithoutExt}
      </span>
    </div>
  );
};

// ── Exported types (kept for backward compat with imports elsewhere) ─────────

export type PostDisplayType = string;

// ── Component ────────────────────────────────────────────────────────────────

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTemplateId?: string | null;
  onPostCreated?: () => void;
  templates?: PostTemplate[];
}

const CreatePostModal = ({
  isOpen,
  onClose,
  initialTemplateId = null,
  onPostCreated,
  templates: providedTemplates,
}: CreatePostModalProps) => {
  const { user } = useAuth();
  const hasProvidedTemplates = providedTemplates !== undefined;

  // Template state — fetch on mount so the full list is ready when the modal first opens
  const [internalTemplates, setInternalTemplates] = useState<PostTemplate[]>(SYSTEM_TEMPLATES);
  const templates = providedTemplates ?? internalTemplates;
  const [loadingTemplates, setLoadingTemplates] = useState(!hasProvidedTemplates);
  const [selectedId, setSelectedId] = useState<string | null>(initialTemplateId);

  useEffect(() => {
    if (hasProvidedTemplates) {
      setLoadingTemplates(false);
      return;
    }

    listPostTemplates()
      .then(setInternalTemplates)
      .finally(() => setLoadingTemplates(false));
  }, [hasProvidedTemplates]);

  // Re-sync selectedId when the modal opens with a specific initialTemplateId
  useEffect(() => {
    if (isOpen) setSelectedId(initialTemplateId ?? null);
  }, [isOpen, initialTemplateId]);
  const selectedTemplate = selectedId
    ? (() => {
        const t = templates.find((t) => t.template_uq_id === selectedId);
        return t ? mergeSystemTemplateConfigs(t) : null;
      })()
    : null;

  // General post content (used when no template selected)
  const [content, setContent] = useState("");

  // Template-based block values
  const [blockValues, setBlockValues] = useState<Record<string, PostBlockValue>>(() =>
    selectedTemplate ? initBlockValues(selectedTemplate) : {}
  );

  // Media state
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [mediaAltTexts, setMediaAltTexts] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Media editor step state
  const [step, setStep] = useState<"compose" | "media">("compose");
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [stagedPreviews, setStagedPreviews] = useState<string[]>([]);
  const [stagedAltTexts, setStagedAltTexts] = useState<string[]>([]);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getPlainText = (html: string): string => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  const getMediaType = (file: File): "image" | "video" | "pdf" | "document" => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type === "application/pdf") return "pdf";
    return "document";
  };

  const isGeneral = selectedId === null;

  // Check if template form has required fields filled
  const hasRequiredFieldsFilled = (): boolean => {
    if (!selectedTemplate) return false;
    for (const block of selectedTemplate.blocks) {
      if (!block.required) continue;
      const val = blockValues[block.id];
      if (!val) return false;
      const raw = val.value;
      if (raw === null || raw === undefined) return false;
      if (typeof raw === "string" && !getPlainText(raw).trim()) return false;
      if (Array.isArray(raw) && raw.length === 0) return false;
      // Object-typed blocks: stat_grid/metric_row (Record<string, string>)
      if (typeof raw === "object" && !Array.isArray(raw) && raw !== null) {
        if (block.type === "stat_grid" || block.type === "metric_row") {
          const hasAnyValue = Object.values(raw as Record<string, string>).some((v) => v?.trim());
          if (!hasAnyValue) return false;
        }
        if (block.type === "author_line") {
          if (!(raw as any).authors?.trim()) return false;
        }
      }
    }
    return true;
  };

  const hasChanges = (): boolean => {
    if (isGeneral) {
      return getPlainText(content).trim().length > 0 || mediaFiles.length > 0;
    }
    // Check if any block has non-empty value
    return Object.values(blockValues).some((bv) => {
      const raw = bv?.value;
      if (typeof raw === "string") return getPlainText(raw).trim().length > 0;
      if (Array.isArray(raw)) return raw.length > 0;
      if (raw && typeof raw === "object") return Object.keys(raw).some((k) => (raw as any)[k]);
      return false;
    });
  };

  const [pendingSwitch, setPendingSwitch] = useState<{
    id: string | null;
    template: PostTemplate | null;
  } | null>(null);

  const handleTemplateSelect = (id: string | null, template: PostTemplate | null) => {
    if (id === selectedId) return;
    if (hasChanges()) {
      setPendingSwitch({ id, template });
    } else {
      applyTemplateSwitch(id, template);
    }
  };

  const applyTemplateSwitch = (id: string | null, template: PostTemplate | null) => {
    setSelectedId(id);
    setContent("");
    setBlockValues(template ? initBlockValues(template) : {});
    setMediaFiles([]);
    setMediaPreviews([]);
    setMediaAltTexts([]);
    setPendingSwitch(null);
    setShowPreview(false);
  };

  // ── Media editor helpers (unchanged from original) ─────────────────────────

  const openMediaStep = () => {
    setStagedFiles([...mediaFiles]);
    setStagedPreviews([...mediaPreviews]);
    setStagedAltTexts([...mediaAltTexts]);
    setSelectedMediaIndex(Math.max(0, mediaFiles.length - 1));
    setStep("media");
  };

  const handleMediaBack = () => {
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
  };

  const handleMediaNext = () => {
    setMediaFiles([...stagedFiles]);
    setMediaPreviews([...stagedPreviews]);
    setMediaAltTexts([...stagedAltTexts]);
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
  };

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

  const removeStagedMedia = (index: number) => {
    setStagedFiles((prev) => prev.filter((_, i) => i !== index));
    setStagedPreviews((prev) => prev.filter((_, i) => i !== index));
    setStagedAltTexts((prev) => prev.filter((_, i) => i !== index));
    setSelectedMediaIndex((prev) =>
      Math.min(prev, Math.max(0, stagedFiles.length - 2))
    );
  };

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

  const clearAllMedia = () => {
    setMediaFiles([]);
    setMediaPreviews([]);
    setMediaAltTexts([]);
  };

  // ── Build plaintext fallback from block values ─────────────────────────────
  const buildFallbackContent = (): string => {
    if (!selectedTemplate) return "";
    const parts: string[] = [];
    for (const block of [...selectedTemplate.blocks].sort((a, b) => a.order - b.order)) {
      const bv = blockValues[block.id];
      if (!bv) continue;
      const raw = bv.value;
      if (typeof raw === "string" && raw.trim()) {
        if (block.type === "heading") {
          parts.push(`<p><strong>${raw.trim()}</strong></p>`);
        } else if (block.type === "rich_text") {
          if (getPlainText(raw).trim()) parts.push(raw);
        } else if (block.type === "labeled_text") {
          const label = (block.config as any).fieldLabel ?? block.label;
          parts.push(`<p>${label}: ${raw.trim()}</p>`);
        } else {
          parts.push(`<p>${raw.trim()}</p>`);
        }
      } else if (Array.isArray(raw) && raw.length > 0) {
        // tag_chips, chip_group
        if (typeof raw[0] === "string") {
          parts.push(`<p>${(raw as string[]).join(", ")}</p>`);
        }
        // data_boxes
        if (typeof raw[0] === "object" && "name" in raw[0]) {
          for (const box of raw as DataBoxValue[]) {
            const fields = box.fields
              .filter((f) => f.key || f.value)
              .map((f) => `${f.key}: ${f.value}`)
              .join(", ");
            if (box.name || fields) parts.push(`<p>${box.name}${fields ? ` — ${fields}` : ""}</p>`);
          }
        }
      } else if (raw && typeof raw === "object" && !Array.isArray(raw) && raw !== null) {
        // stat_grid, metric_row (Record<string, string>), cta_button, author_line
        if (block.type === "stat_grid" || block.type === "metric_row") {
          const entries = Object.entries(raw as Record<string, string>).filter(([, v]) => v);
          if (entries.length > 0) {
            parts.push(`<p>${entries.map(([, v]) => v).join(" | ")}</p>`);
          }
        } else if (block.type === "author_line") {
          const al = raw as { authors: string; date?: string };
          if (al.authors) parts.push(`<p>${al.authors}${al.date ? ` — ${al.date}` : ""}</p>`);
        } else if (block.type === "cta_button") {
          const cta = raw as { label?: string; url?: string };
          if (cta.label) parts.push(`<p>${cta.label}</p>`);
        }
      }
    }
    // Ensure at least some content so the API doesn't reject it
    return parts.length > 0 ? parts.join("") : "<p>&#8203;</p>";
  };

  const handleSubmit = async () => {
    if (!isGeneral && selectedTemplate) {
      if (!hasRequiredFieldsFilled()) {
        showErrorToast("Please fill in all required fields");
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

      let postContent: string;
      let postMetadata: StructuredPostV2 | undefined;

      if (!isGeneral && selectedTemplate) {
        postContent = buildFallbackContent();
        postMetadata = {
          __kitsa_structured__: true,
          version: 2,
          template_slug: selectedTemplate.template_uq_id,
          template_snapshot: selectedTemplate,
          block_values: blockValues,
        };
      } else {
        postContent = content;
        postMetadata = undefined;
      }

      await createPost({
        content: postContent,
        post_type: selectedTemplate
          ? selectedTemplate.is_system
            ? selectedTemplate.template_uq_id
            : "other"
          : "general",
        visibility: "public",
        media: media.length > 0 ? media : undefined,
        post_metadata: postMetadata as any,
      });

      // Reset form
      setContent("");
      setBlockValues(selectedTemplate ? initBlockValues(selectedTemplate) : {});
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
    setBlockValues(selectedTemplate ? initBlockValues(selectedTemplate) : {});
    setMediaFiles([]);
    setMediaPreviews([]);
    setMediaAltTexts([]);
    setStagedFiles([]);
    setStagedPreviews([]);
    setStagedAltTexts([]);
    setStep("compose");
    setSelectedId(initialTemplateId ?? null);
    setShowDiscardModal(false);
    setShowPreview(false);
    onClose();
  };

  const handleClose = () => {
    if (isSubmitting) return;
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

  const isSubmitDisabled = (): boolean => {
    if (isSubmitting) return true;
    if (isGeneral) {
      return !getPlainText(content).trim() && mediaFiles.length === 0;
    }
    return !hasRequiredFieldsFilled();
  };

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
              {isGeneral && (
                <>
                  <button
                    type="button"
                    title="Photo"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-primary transition-colors disabled:opacity-40 text-sm"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    title="Video"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-primary transition-colors disabled:opacity-40 text-sm"
                  >
                    <Video className="w-4 h-4" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    title="Document"
                    onClick={openMediaStep}
                    disabled={isSubmitting || mediaFiles.length >= 10}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-primary transition-colors disabled:opacity-40 text-sm"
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
                className="!border-none !rounded-full px-5 text-muted-foreground hover:bg-muted"
                onClick={handleClose}
                disabled={isSubmitting}
              />
              <Button
                variant="secondary"
                title="Post"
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
        <div className="p-4">
          {/* ── Edit / Preview tabs ── */}
          <div className="flex rounded-lg border border-border overflow-hidden text-sm mb-4">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 font-medium transition-colors ${!showPreview ? "bg-primary/5 text-primary" : "text-muted-foreground hover:bg-background"
                }`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 font-medium border-l border-border transition-colors ${showPreview ? "bg-primary/5 text-primary" : "text-muted-foreground hover:bg-background"
                }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          </div>

          {/* ── Edit mode ── */}
          {!showPreview && (
            <div className="space-y-4">
              {/* Post Type Selector — dynamic from templates */}
              <TemplateTypeSelector
                templates={templates}
                selectedId={selectedId}
                onSelect={handleTemplateSelect}
                disabled={isSubmitting}
                isLoading={loadingTemplates}
              />
              <div>
                {isGeneral && (
                  <RichTextEditor
                    value={content}
                    onChange={(html) => setContent(html)}
                    placeholder="What's on your mind?"
                    maxLength={10000}
                    showCounter
                    disabled={isSubmitting}
                  />
                )}
                {selectedTemplate && (
                  <DynamicPostForm
                    template={selectedTemplate}
                    values={blockValues}
                    onChange={setBlockValues}
                    disabled={isSubmitting}
                  />
                )}
              </div>

              {/* Committed media grid — shown below content */}
              {mediaFiles.length > 0 && (
                <div className="relative">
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

                  <div className="flex flex-wrap gap-2">
                    {mediaPreviews.map((preview, i) => (
                      <div
                        key={i}
                        className="relative w-20 h-20 rounded-lg border border-border overflow-hidden flex-shrink-0"
                      >
                        <MediaThumbnail file={mediaFiles[i]!} preview={preview} />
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
          )}

          {/* ── Preview mode ── */}
          {showPreview && (
            <div className="border border-border rounded-xl overflow-hidden bg-card">
              {/* Author row */}
              <div className="flex items-center gap-2.5 px-4 pt-4 pb-2">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary flex-shrink-0 overflow-hidden">
                  {user?.image ? (
                    <img src={user.image} alt={user.name ?? ""} className="w-full h-full object-cover" />
                  ) : (
                    <span>
                      {user?.name
                        ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
                        : "?"}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{user?.name ?? "You"}</p>
                  <p className="text-xs text-muted-foreground">Just now</p>
                </div>
                <span className="flex-shrink-0 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                  Preview
                </span>
              </div>
              {/* Post content */}
              <div className="px-4 pb-0">
                {isGeneral ? (
                  getPlainText(content).trim() ? (
                    <div
                      className="post-content text-sm text-foreground leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: content }}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground italic text-center py-6">Start writing to see a preview…</p>
                  )
                ) : selectedTemplate ? (
                  <DynamicPostCard
                    templateSnapshot={selectedTemplate}
                    blockValues={blockValues}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground italic text-center py-6">Select a post type to see a preview…</p>
                )}
              </div>
              {/* Attached media */}
              {mediaFiles.length > 0 && (
                <PreviewMediaGrid
                  items={mediaFiles.map((file, i): PreviewMediaItem => {
                    const isImage = file.type.startsWith("image/");
                    const isVideo = file.type.startsWith("video/");
                    return {
                      type: isImage ? "image" : isVideo ? "video" : "document",
                      src: mediaPreviews[i] ?? "",
                      name: file.name,
                    };
                  })}
                />
              )}
              <div className="pb-4" />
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
              className="!rounded-full px-6 border border-border text-foreground hover:bg-muted"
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
          <div className="flex-1 bg-muted flex flex-col items-center justify-center overflow-hidden relative">
            {stagedFiles.length === 0 ? (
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
                  <p className="text-lg font-semibold text-foreground mb-1">Select files to begin</p>
                  <p className="text-sm text-muted-foreground">Share images, videos, or documents in your post.</p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary transition-colors"
                >
                  Upload from computer
                </button>
              </div>
            ) : (
              (() => {
                const file = stagedFiles[selectedMediaIndex];
                const preview = stagedPreviews[selectedMediaIndex];

                if (file?.type.startsWith("video/") && preview) {
                  return (
                    <div className="w-full h-full flex items-center justify-center p-4">
                      <video key={selectedMediaIndex} src={preview} controls className="max-w-full max-h-full rounded-lg shadow-md" />
                    </div>
                  );
                }

                if (file?.type.startsWith("image/") && preview) {
                  return (
                    <div className="w-full h-full flex items-center justify-center p-4">
                      <img key={selectedMediaIndex} src={preview} alt="" className="max-w-full max-h-full object-contain rounded-lg shadow-md" />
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
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground">
                    <FileText className="w-16 h-16 text-border" />
                    <span className="text-sm font-medium">{file?.name}</span>
                  </div>
                );
              })()
            )}
          </div>

          {/* ── Right: thumbnail strip + controls ── */}
          {stagedFiles.length > 0 && (
            <div className="w-48 flex-shrink-0 border-l border-border bg-card flex flex-col">
              <div className="px-3 pt-3 pb-2 text-xs text-muted-foreground font-medium">
                {selectedMediaIndex + 1} of {stagedFiles.length}
              </div>

              <div className="flex-1 overflow-y-auto px-3 space-y-2">
                {stagedPreviews.map((preview, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedMediaIndex(i)}
                    className={`relative w-full aspect-square rounded-lg overflow-hidden border-2 transition-colors ${i === selectedMediaIndex
                      ? "border-green-600"
                      : "border-transparent hover:border-border"
                      }`}
                  >
                    <MediaThumbnail file={stagedFiles[i]} preview={preview} />
                    <span className="absolute bottom-1 left-1 text-[10px] text-white bg-black/50 rounded px-1 leading-tight">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </button>
                ))}
              </div>

              <div className="px-3 py-3 border-t border-border flex items-center justify-between">
                <button
                  type="button"
                  title="Duplicate"
                  onClick={() => duplicateStagedMedia(selectedMediaIndex)}
                  disabled={stagedFiles.length >= 10}
                  className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Delete"
                  onClick={() => removeStagedMedia(selectedMediaIndex)}
                  className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Add more"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={stagedFiles.length >= 10}
                  className="p-1.5 rounded-full border-2 border-border text-muted-foreground hover:border-foreground/60 hover:text-foreground disabled:opacity-30 transition-colors"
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

      {/* ── Template switch confirmation ── */}
      <ConfirmModal
        isOpen={!!pendingSwitch}
        onClose={() => setPendingSwitch(null)}
        onConfirm={() => {
          if (pendingSwitch) applyTemplateSwitch(pendingSwitch.id, pendingSwitch.template);
        }}
        title="Switch post type?"
        description="Switching will discard your current content. Continue?"
        confirmText="Switch"
        cancelText="Cancel"
      />
    </>
  );
};

export default CreatePostModal;
