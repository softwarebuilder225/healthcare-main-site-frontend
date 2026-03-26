import React, { useState } from "react";
import type { ToolCall } from "./StreamTypes";

const TOOL_ICONS: Record<string, React.ReactNode> = {
  get_knowledge_context: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  ),
  search_knowledge_base: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  ),
};

const DEFAULT_ICON = (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

interface Props {
  toolCall: ToolCall;
}

/**
 * Collapsible pill showing a tool call: icon + name + status.
 * Expands to show the query sent to the tool and the result returned.
 */
export function StreamToolCallPill({ toolCall }: Props) {
  const [open, setOpen] = useState(false);
  const icon = TOOL_ICONS[toolCall.name] ?? DEFAULT_ICON;
  const label = toolCall.displayName || toolCall.name;

  return (
    <div className="mb-1 mr-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs bg-blue-50 border border-blue-100 text-blue-700 hover:bg-blue-100 hover:border-blue-200 px-2.5 py-1 rounded-full transition-colors"
      >
        <span className="text-blue-500">{icon}</span>
        <span className="font-medium">Tool Called: {label}</span>
        {toolCall.isComplete ? (
          <span className="text-green-500">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </span>
        ) : (
          <span className="inline-block w-2.5 h-2.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        )}
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className={`transition-transform text-blue-400 ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="mt-1.5 rounded-lg border border-blue-100 bg-blue-50/60 overflow-hidden text-xs">
          {/* Query */}
          <div className="px-3 py-2 border-b border-blue-100">
            <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1">Input</p>
            <p className="text-gray-700 font-mono leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto">
              {toolCall.query || <span className="text-gray-400 italic">—</span>}
            </p>
          </div>

          {/* Result */}
          <div className="px-3 py-2">
            <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1">Output</p>
            {toolCall.isComplete ? (
              <p className="text-gray-700 font-mono leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                {toolCall.result || <span className="text-gray-400 italic">No output</span>}
              </p>
            ) : (
              <span className="text-gray-400 italic">Waiting for result…</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
