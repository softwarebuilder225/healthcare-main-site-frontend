import React, { memo, useState } from "react";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import type { AgentMessage } from "./StreamTypes";
import MarkdownContent from "./MarkdownContent";
import { StreamThinkingBlock } from "@/components/ui/protocols/chat/StreamThinkingBlock";
import { StreamToolCallPill } from "@/components/ui/protocols/chat/StreamToolCallPill";
import { StreamFollowUpChips } from "@/components/ui/protocols/chat/StreamFollowUpChips";
import { StreamReferences } from "@/components/ui/protocols/chat/StreamReferences";
import { DotEllipsis } from "@/components/ui/protocols/chat/DotEllipsis";

interface Props {
  message: AgentMessage;
  onFollowUpClick?: (q: string) => void;
}

async function copyAsHtml(text: string): Promise<void> {
  const html = String(
    await remark()
      .use(remarkGfm)
      .use(remarkHtml, { sanitize: false })
      .process(text)
  );
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]);
  } catch {
    await navigator.clipboard.writeText(text);
  }
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    await copyAsHtml(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={handle}
      className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-800"
      title={copied ? "Copied!" : "Copy"}
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

/**
 * Agent message bubble.
 * Renders: thinking blocks → tool call pills → streamed/complete markdown content
 * → copy button → references → follow-up chips.
 */
function StreamAgentBubble({ message, onFollowUpClick }: Props) {
  const { content, isStreaming, thinkingBlocks, toolCalls, metadata } = message;
  const hasContent = content.trim().length > 0;

  const followUps = metadata?.follow_up_questions ?? [];
  const references = metadata?.references_list ?? [];

  return (
    <div className="flex items-start gap-2 mb-3 justify-start">
      {/* Avatar */}
      <div className="w-6 h-6 mt-1 rounded flex-shrink-0 overflow-hidden">
        <img src="/images/Logo/logo-small.png" alt="Agent" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0 max-w-[85%]">
        {/* Thinking blocks (collapsed) */}
        {thinkingBlocks.length > 0 && <StreamThinkingBlock blocks={thinkingBlocks} />}

        {/* Tool call pills */}
        {toolCalls.length > 0 && (
          <div className="mb-2 flex flex-wrap">
            {toolCalls.map((tc) => (
              <StreamToolCallPill key={tc.id} toolCall={tc} />
            ))}
          </div>
        )}

        {/* Message bubble */}
        <div className="relative group px-3 py-2 rounded-lg rounded-bl-sm bg-gray-100 text-gray-800 text-sm max-w-full min-w-0 overflow-hidden">
          {/* Hover copy button */}
          {hasContent && !isStreaming && (
            <button
              type="button"
              onClick={() => copyAsHtml(content)}
              className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-gray-200 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Copy"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
          )}

          {/* Content */}
          {isStreaming && !hasContent ? (
            <span className="italic text-gray-500 inline-flex items-center gap-1">
              <span>Thinking</span>
              <DotEllipsis />
            </span>
          ) : (
            <MarkdownContent content={content} />
          )}

          {/* References */}
          {references.length > 0 && <StreamReferences references={references} />}

          {/* Bottom copy button */}
          {hasContent && !isStreaming && (
            <div className="mt-2 flex justify-end">
              <CopyButton text={content} />
            </div>
          )}
        </div>

        {/* Follow-up chips (outside bubble) */}
        {followUps.length > 0 && (
          <StreamFollowUpChips questions={followUps} onClick={onFollowUpClick} />
        )}

        {/* Timestamp */}
        {message.createdAt && (
          <div className="text-xs text-gray-400 mt-1">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(StreamAgentBubble);
