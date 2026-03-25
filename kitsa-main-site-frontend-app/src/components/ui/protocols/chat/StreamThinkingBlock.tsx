import React, { useState } from "react";
import type { ThinkingBlock } from "@/components/ui/protocols/chat/StreamTypes";

interface Props {
  blocks: ThinkingBlock[];
}

/**
 * Collapsible "AI thought about this" panel.
 * Shows a summary chip; expands to full thinking text.
 */
export function StreamThinkingBlock({ blocks }: Props) {
  const [open, setOpen] = useState(false);

  if (blocks.length === 0) return null;

  const fullText = blocks.map((b) => b.content).join("\n\n---\n\n");

  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-full transition-colors"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <span>AI thought about this</span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-mono max-h-48 overflow-y-auto">
          {fullText}
        </div>
      )}
    </div>
  );
}
