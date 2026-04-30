import React, { memo, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ResourceItem } from "@/types/chat-resources";

interface Props {
  onSend: (content: string, datahubIds: number[], kbIds: number[]) => void;
  disabled?: boolean;
  placeholder?: string;
  /** Resources attached to the next message (drag & drop from sidebar). */
  attachedResources?: ResourceItem[];
  /** Called when a resource is dragged onto the input area. */
  onDropResource?: (item: ResourceItem) => void;
  /** Called when the user removes an attached resource chip. */
  onRemoveResource?: (id: number, resourceType: "datahub" | "kb") => void;
  /** Called right after a message is sent — use to clear attached resources. */
  onAfterSend?: () => void;
  /** When set, pre-fills the textarea with this text. */
  prefillValue?: string;
}

const RESOURCE_TYPE_LABEL: Record<string, string> = {
  datahub: "Data Hub",
  kb: "KB",
};

/**
 * Chat input bar with auto-resize textarea, attached resource chips,
 * and drag-and-drop support matching the original ChatBox behaviour.
 */
function StreamChatInput({
  onSend,
  disabled = false,
  placeholder = "Ask KScribe anything...",
  attachedResources = [],
  onDropResource,
  onRemoveResource,
  onAfterSend,
  prefillValue,
}: Props) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (prefillValue !== undefined) setValue(prefillValue);
  }, [prefillValue]);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragCounterRef = useRef(0);

  // ── Send ───────────────────────────────────────────────────────────────────

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    const datahubIds = attachedResources
      .filter((r) => r.resourceType === "datahub")
      .map((r) => r.id);
    const kbIds = attachedResources
      .filter((r) => r.resourceType === "kb")
      .map((r) => r.id);
    onSend(trimmed, datahubIds, kbIds);
    setValue("");
    onAfterSend?.();
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  // ── Drag & drop ────────────────────────────────────────────────────────────

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current += 1;
    if (e.dataTransfer.types.includes("application/resource-item")) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) setIsDragOver(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("application/resource-item")) {
      e.dataTransfer.dropEffect = "copy";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounterRef.current = 0;
    setIsDragOver(false);
    const raw = e.dataTransfer.getData("application/resource-item");
    if (!raw) return;
    try {
      onDropResource?.(JSON.parse(raw) as ResourceItem);
    } catch {
      // ignore malformed drag data
    }
  };

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div
      className={`relative flex-shrink-0 border-t border-border bg-background/70 px-5 py-3 transition-colors duration-150
        ${isDragOver ? "ring-2 ring-inset ring-ring bg-primary/5" : ""}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drag overlay hint */}
      {isDragOver && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="bg-primary text-white text-sm font-medium px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 opacity-90">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
            Drop to attach resource
          </div>
        </div>
      )}

      {/* Hint text */}
      <p className="mb-2 px-1 text-xs font-medium text-muted-foreground">
        Drag and Drop Data Hub or Knowledge Base items into chat to ask questions about them.
      </p>

      {/* Attached resource chips */}
      {attachedResources.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {attachedResources.map((res) => (
            <span
              key={`${res.resourceType}-${res.id}`}
              className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 bg-primary/5 border border-primary/20 rounded-md text-xs text-primary max-w-[180px]"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="flex-shrink-0">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
              <span className="truncate">{res.title}</span>
              <span className="flex-shrink-0 text-[9px] text-primary mr-0.5">
                {RESOURCE_TYPE_LABEL[res.resourceType] ?? res.resourceType}
              </span>
              <button
                type="button"
                onClick={() => onRemoveResource?.(res.id, res.resourceType)}
                className="flex-shrink-0 p-0.5 rounded hover:bg-primary/20 text-primary hover:text-primary transition-colors"
                title="Remove attachment"
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Text input row */}
      <div className="flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2.5 shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15 transition-all duration-200">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={
            disabled
              ? "Analyzing…"
              : attachedResources.length > 0
                ? "Ask anything… (resource attached)"
                : placeholder
          }
          rows={1}
          className="flex-1 bg-transparent resize-none outline-none text-sm font-medium text-foreground placeholder:text-muted-foreground placeholder:font-normal leading-5 disabled:opacity-50 min-h-[20px]"
          style={{ maxHeight: "96px" }}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 self-center transition-all duration-200 active:scale-90
            ${canSend
              ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-sm"
              : "bg-muted text-muted-foreground"
            }`}
          aria-label="Send message"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default memo(StreamChatInput);
