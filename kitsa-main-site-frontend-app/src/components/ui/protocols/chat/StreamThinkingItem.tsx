"use client";

import React, { memo, useState } from "react";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";

interface Props {
  id: string;
  content: string;
  isStreaming: boolean;
}

const BrainIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className={`transition-transform text-amber-400 ${open ? "rotate-180" : ""}`}
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/**
 * Standalone thinking block rendered as a sequential stream item.
 * Shows a collapsible amber pill with the agent's reasoning text.
 */
function StreamThinkingItem({ content, isStreaming }: Props) {
  const [open, setOpen] = useState(false);
  const hasContent = content.trim().length > 0;

  return (
    <div className="flex items-start gap-2 mb-1 justify-start">
      {/* Avatar column — matches agent bubble width */}
      <div className="w-6 h-6 mt-1 rounded flex-shrink-0 overflow-hidden opacity-40">
        <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0 max-w-[85%]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs bg-amber-50 border border-amber-100 text-amber-700 hover:bg-amber-100 hover:border-amber-200 px-2.5 py-1.5 rounded-lg transition-colors"
        >
          {isStreaming ? (
            <span className="inline-block w-2.5 h-2.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="text-amber-500">
              <BrainIcon />
            </span>
          )}
          <span className="font-medium">
            {isStreaming ? (
              <span className="inline-flex items-center gap-1">
                Thinking
                <DotEllipsis />
              </span>
            ) : (
              "Thought"
            )}
          </span>
          {hasContent && <ChevronIcon open={open} />}
        </button>

        {open && hasContent && (
          <div className="mt-1.5 text-xs text-gray-600 bg-amber-50/60 border border-amber-100 rounded-lg px-3 py-2 max-h-40 overflow-y-auto font-mono leading-relaxed whitespace-pre-wrap">
            {content}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(StreamThinkingItem);
