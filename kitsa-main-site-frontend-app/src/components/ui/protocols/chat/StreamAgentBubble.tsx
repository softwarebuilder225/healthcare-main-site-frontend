import React, { memo, useState } from "react";
import { Lightbulb } from "lucide-react";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import type { AgentMessage } from "./StreamTypes";
import MarkdownContent from "./MarkdownContent";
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
      className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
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
 * Renders: streamed/complete markdown content → copy button → references
 * → follow-up chips.
 *
 * Thinking blocks and tool call pills are now separate sequential StreamItems
 * that appear directly above this bubble in `StreamMessageList`.
 */
function StreamAgentBubble({ message, onFollowUpClick }: Props) {
  const { content, isStreaming, metadata } = message;
  const hasContent = content.trim().length > 0;

  const followUps = metadata?.follow_up_questions ?? [];
  const references = metadata?.references_list ?? [];

  return (
    <div className="flex items-start gap-2 mb-3 justify-start">
      {/* Avatar */}

      <div className="flex-1 min-w-0 max-w-[85%]">
        {/* Message bubble */}
        <div className="rounded-2xl rounded-tl-md bg-border/50 border border-border px-4 py-3.5 text-[14px] text-foreground leading-relaxed space-y-3 shadow-sm">
          {/* Hover copy button */}
          {hasContent && !isStreaming && (
            <button
              type="button"
              onClick={() => copyAsHtml(content)}
              className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-muted text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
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
            <span className="inline-flex items-center gap-2 py-1 text-xs text-muted-foreground">
              <span className="inline-block w-3.5 h-3.5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              <span className="font-medium inline-flex items-center gap-1">
                Thinking
              </span>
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
          <div className="text-xs text-muted-foreground mt-1">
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
